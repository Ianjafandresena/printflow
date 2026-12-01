import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { DataSource, QueryFailedError, Repository } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../users/user-role.enum.js';
import { CompanyRequestContext } from './company-auth.guard.js';
import {
  CompanyStatus,
  MembershipRole,
  MembershipStatus,
} from './company.enums.js';
import { Company } from './entities/company.entity.js';
import { CompanyMembership } from './entities/company-membership.entity.js';
import { CreateCompanyMemberDto } from './dto/create-company-member.dto.js';
import { UpdateCompanyMembershipDto } from './dto/update-company-membership.dto.js';
import { Role } from '../rbac/entities/role.entity.js';
import { RoleScope } from '../rbac/role-scope.enum.js';
import { PermissionCode } from '../rbac/permission-codes.js';

const BCRYPT_ROUNDS = 12;

export interface CompanyMemberView {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: MembershipRole;
  status: MembershipStatus;
  createdAt: Date;
}

@Injectable()
export class CompanyMembershipsService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(CompanyMembership)
    private readonly memberships: Repository<CompanyMembership>,
  ) {}

  async list(context: CompanyRequestContext): Promise<{
    company: { id: string; name: string };
    quota: { limit: number; used: number; available: number };
    members: CompanyMemberView[];
  }> {
    this.assertCanList(context);

    const company = await this.dataSource.getRepository(Company).findOneBy({
      id: context.companyId,
      status: CompanyStatus.ACTIVE,
    });
    if (!company) throw new NotFoundException('Entreprise introuvable.');

    const members = await this.memberships
      .createQueryBuilder('membership')
      .innerJoinAndSelect('membership.user', 'user')
      .innerJoinAndSelect('membership.roleDefinition', 'role')
      .where('membership.companyId = :companyId', {
        companyId: context.companyId,
      })
      .orderBy('membership.createdAt', 'ASC')
      .getMany();
    const used = await this.countBillableInCompany(
      this.memberships,
      context.companyId,
    );

    return {
      company: { id: company.id, name: company.name },
      quota: {
        limit: company.memberLimit,
        used,
        available: Math.max(0, company.memberLimit - used),
      },
      members: members.map((membership) => this.toMemberView(membership)),
    };
  }

  async create(
    context: CompanyRequestContext,
    input: CreateCompanyMemberDto,
  ): Promise<{ member: CompanyMemberView; quota: { limit: number; used: number; available: number } }> {
    if (input.password && Buffer.byteLength(input.password, 'utf8') > 72) {
      throw new BadRequestException(
        'Le mot de passe temporaire ne peut pas dépasser 72 octets.',
      );
    }
    const passwordHash = input.password
      ? await bcrypt.hash(input.password, BCRYPT_ROUNDS)
      : null;

    try {
      return await this.dataSource.transaction(async (manager) => {
        const company = await manager
          .createQueryBuilder(Company, 'company')
          .setLock('pessimistic_write')
          .where('company.id = :companyId', { companyId: context.companyId })
          .andWhere('company.status = :status', {
            status: CompanyStatus.ACTIVE,
          })
          .getOne();
        if (!company) throw new NotFoundException('Entreprise introuvable.');

        const role = await manager.getRepository(Role).findOneBy({
          code: input.role,
          scope: RoleScope.COMPANY,
        });
        if (!role || role.isPrimaryOwner) {
          throw new BadRequestException('Le rôle demandé ne peut pas être attribué.');
        }
        this.assertCanAssignRole(context, role.code);

        const usedBefore = await this.countBillableInCompany(
          manager.getRepository(CompanyMembership),
          context.companyId,
        );
        if (usedBefore >= company.memberLimit) {
          throw new ConflictException(
            `Quota atteint (${usedBefore}/${company.memberLimit} comptes).`,
          );
        }

        const membershipRepository = manager.getRepository(CompanyMembership);
        const existingMembership = await membershipRepository
          .createQueryBuilder('membership')
          .innerJoin('membership.user', 'user')
          .where('membership.companyId = :companyId', {
            companyId: context.companyId,
          })
          .andWhere('user.email = :email', { email: input.email })
          .getOne();
        if (existingMembership) {
          throw new ConflictException(
            existingMembership.status === MembershipStatus.REVOKED
              ? 'Cette personne possède déjà une appartenance révoquée. Réactivez-la depuis la liste.'
              : 'Cette personne appartient déjà à cette entreprise.',
          );
        }

        const userRepository = manager.getRepository(User);
        let user = await userRepository.findOneBy({ email: input.email });
        if (user) {
          if (!user.isActive || !user.isApproved) {
            throw new BadRequestException(
              'Le compte global existant est inactif ou en attente de validation.',
            );
          }
        } else {
          if (!passwordHash) {
            throw new BadRequestException(
              'Un mot de passe temporaire est requis pour créer un nouveau compte.',
            );
          }
          user = await userRepository.save(
            userRepository.create({
              email: input.email,
              firstName: input.firstName,
              lastName: input.lastName,
              passwordHash,
              role: UserRole.EMPLOYEE,
              isActive: true,
              isApproved: true,
              requiresCompanyContext: true,
            }),
          );
        }
        if (!user.requiresCompanyContext) {
          user.requiresCompanyContext = true;
          user = await userRepository.save(user);
        }

        const membership = await membershipRepository.save(
          membershipRepository.create({
            companyId: context.companyId,
            userId: user.id,
            role: role.code as MembershipRole,
            roleId: role.id,
            roleScope: RoleScope.COMPANY,
            status: MembershipStatus.ACTIVE,
          }),
        );
        membership.user = user;
        membership.roleDefinition = role;
        const used = usedBefore + 1;
        return {
          member: this.toMemberView(membership),
          quota: {
            limit: company.memberLimit,
            used,
            available: Math.max(0, company.memberLimit - used),
          },
        };
      });
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException(
          'Cette adresse e-mail ou appartenance existe déjà.',
        );
      }
      throw error;
    }
  }

  async update(
    context: CompanyRequestContext,
    membershipId: string,
    input: UpdateCompanyMembershipDto,
  ): Promise<{ member: CompanyMemberView; quota: { limit: number; used: number; available: number } }> {
    if (!input.role && !input.status) {
      throw new BadRequestException('Aucune modification fournie.');
    }
    if (membershipId === context.membershipId) {
      throw new ForbiddenException(
        'Vous ne pouvez pas modifier votre propre appartenance.',
      );
    }

    return this.dataSource.transaction(async (manager) => {
      const company = await manager
        .createQueryBuilder(Company, 'company')
        .setLock('pessimistic_write')
        .where('company.id = :companyId', { companyId: context.companyId })
        .andWhere('company.status = :status', { status: CompanyStatus.ACTIVE })
        .getOne();
      if (!company) throw new NotFoundException('Entreprise introuvable.');

      const membershipRepository = manager.getRepository(CompanyMembership);
      const membership = await manager
        .createQueryBuilder(CompanyMembership, 'membership')
        .setLock('pessimistic_write')
        .innerJoinAndSelect('membership.user', 'user')
        .innerJoinAndSelect('membership.roleDefinition', 'role')
        .where('membership.id = :membershipId', { membershipId })
        .andWhere('membership.companyId = :companyId', {
          companyId: context.companyId,
        })
        .getOne();
      if (!membership) {
        throw new NotFoundException('Membre introuvable dans cette entreprise.');
      }
      if (membership.roleDefinition.isPrimaryOwner) {
        throw new ForbiddenException('Le rôle OWNER ne peut pas être modifié ici.');
      }

      const currentRole = membership.roleDefinition;
      const nextRole = input.role
        ? await manager.getRepository(Role).findOneBy({
            code: input.role,
            scope: RoleScope.COMPANY,
          })
        : currentRole;
      if (!nextRole || nextRole.isPrimaryOwner) {
        throw new BadRequestException('Le rôle demandé ne peut pas être attribué.');
      }
      const nextStatus = input.status ?? membership.status;
      this.assertCanManageTarget(context, currentRole.code, nextRole.code);

      const wasBillable = membership.status !== MembershipStatus.REVOKED;
      const willBeBillable = nextStatus !== MembershipStatus.REVOKED;
      const usedBefore = await this.countBillableInCompany(
        membershipRepository,
        context.companyId,
      );
      if (willBeBillable && !wasBillable && usedBefore >= company.memberLimit) {
        throw new ConflictException(
          `Quota atteint (${usedBefore}/${company.memberLimit} comptes).`,
        );
      }

      membership.role = nextRole.code as MembershipRole;
      membership.roleId = nextRole.id;
      membership.roleScope = RoleScope.COMPANY;
      membership.roleDefinition = nextRole;
      membership.status = nextStatus;
      const saved = await membershipRepository.save(membership);
      const used = usedBefore + Number(willBeBillable) - Number(wasBillable);
      return {
        member: this.toMemberView(saved),
        quota: {
          limit: company.memberLimit,
          used,
          available: Math.max(0, company.memberLimit - used),
        },
      };
    });
  }

  private assertCanList(context: CompanyRequestContext): void {
    if (!context.permissions?.includes(PermissionCode.membersRead)) {
      throw new ForbiddenException('Vous ne pouvez pas consulter les membres.');
    }
  }

  private assertCanAssignRole(
    context: CompanyRequestContext,
    targetRoleCode: string,
  ): void {
    const permission = `company.members.assign.${targetRoleCode.toLowerCase()}`;
    if (
      !context.permissions?.includes(PermissionCode.membersCreate) ||
      !context.permissions.includes(permission)
    ) {
      throw new ForbiddenException('Vous ne pouvez pas attribuer ce rôle.');
    }
  }

  private assertCanManageTarget(
    context: CompanyRequestContext,
    currentRoleCode: string,
    nextRoleCode: string,
  ): void {
    const updatePermission = `company.members.update.${currentRoleCode.toLowerCase()}`;
    if (
      !context.permissions?.includes(PermissionCode.membersUpdate) ||
      !context.permissions.includes(updatePermission)
    ) {
      throw new ForbiddenException('Vous ne pouvez pas modifier ce membre.');
    }
    if (nextRoleCode !== currentRoleCode) {
      this.assertCanAssignRole(context, nextRoleCode);
    }
  }

  private async countBillableInCompany(
    memberships: Repository<CompanyMembership>,
    companyId: string,
  ): Promise<number> {
    return memberships
      .createQueryBuilder('membership')
      .innerJoin('membership.roleDefinition', 'role')
      .where('membership.companyId = :companyId', { companyId })
      .andWhere('role.isPrimaryOwner = false')
      .andWhere('membership.status <> :revoked', {
        revoked: MembershipStatus.REVOKED,
      })
      .getCount();
  }

  private toMemberView(membership: CompanyMembership): CompanyMemberView {
    if (!membership.user) {
      throw new UnauthorizedException('Profil utilisateur indisponible.');
    }
    if (!membership.roleDefinition) {
      throw new UnauthorizedException('Rôle d’appartenance indisponible.');
    }
    return {
      id: membership.id,
      userId: membership.userId,
      firstName: membership.user.firstName,
      lastName: membership.user.lastName,
      email: membership.user.email,
      role: membership.roleDefinition.code as MembershipRole,
      status: membership.status,
      createdAt: membership.createdAt,
    };
  }
}
