import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { DataSource, IsNull, Repository } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import {
  CompanyStatus,
  MembershipRole,
  MembershipStatus,
} from './company.enums.js';
import { Company } from './entities/company.entity.js';
import { CompanyMembership } from './entities/company-membership.entity.js';
import { CompanySession } from './entities/company-session.entity.js';
import { SaasTokenService } from './saas-token.service.js';
import type { CompanyRequestContext } from './company-auth.guard.js';
import { validateImageDataUrl } from '../common/utils/image-data-url.js';
import { UpdateCompanyLogoDto } from './dto/update-company-logo.dto.js';
import { Role } from '../rbac/entities/role.entity.js';
import { RoleScope } from '../rbac/role-scope.enum.js';
import { PermissionCode } from '../rbac/permission-codes.js';

const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
const MAX_COMPANY_LOGO_BYTES = 1024 * 1024;

export interface IssuedCompanySession {
  accessToken: string;
  expiresAt: Date;
  company: { id: string; name: string };
  membership: { id: string; role: MembershipRole };
}

@Injectable()
export class CompaniesService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(CompanyMembership)
    private readonly memberships: Repository<CompanyMembership>,
    @InjectRepository(CompanySession)
    private readonly sessions: Repository<CompanySession>,
    private readonly tokens: SaasTokenService,
  ) {}

  async createCompany(
    userId: string,
    name: string,
  ): Promise<{ id: string; name: string; role: MembershipRole }> {
    const cleanName = name.trim();
    if (!cleanName) throw new ForbiddenException('Le nom de l’entreprise est requis.');

    return this.dataSource.transaction(async (manager) => {
      const users = manager.getRepository(User);
      const user = await users.findOneBy({
        id: userId,
        isActive: true,
        isApproved: true,
      });
      if (!user) throw new UnauthorizedException('Compte inactif.');
      if (!user.requiresCompanyContext) {
        user.requiresCompanyContext = true;
        await users.save(user);
      }

      const company = await manager.getRepository(Company).save(
        manager.getRepository(Company).create({
          name: cleanName,
          status: CompanyStatus.ACTIVE,
        }),
      );
      const ownerRole = await manager.getRepository(Role).findOneBy({
        code: MembershipRole.OWNER,
        scope: RoleScope.COMPANY,
      });
      if (!ownerRole) {
        throw new Error('The required COMPANY OWNER role is not seeded.');
      }
      await manager.getRepository(CompanyMembership).save(
        manager.getRepository(CompanyMembership).create({
          companyId: company.id,
          userId,
          role: MembershipRole.OWNER,
          roleId: ownerRole.id,
          roleScope: RoleScope.COMPANY,
          status: MembershipStatus.ACTIVE,
        }),
      );
      return { id: company.id, name: company.name, role: MembershipRole.OWNER };
    });
  }

  async listMemberships(userId: string): Promise<
    Array<{
      id: string;
      companyId: string;
      companyName: string;
      role: MembershipRole;
      status: MembershipStatus;
    }>
  > {
    const memberships = await this.memberships
      .createQueryBuilder('membership')
      .innerJoinAndSelect('membership.company', 'company')
      .innerJoinAndSelect('membership.roleDefinition', 'role')
      .where('membership.userId = :userId', { userId })
      .andWhere('membership.status = :membershipStatus', {
        membershipStatus: MembershipStatus.ACTIVE,
      })
      .andWhere('company.status = :companyStatus', {
        companyStatus: CompanyStatus.ACTIVE,
      })
      .orderBy('company.name', 'ASC')
      .getMany();
    return memberships.map((membership) => ({
      id: membership.id,
      companyId: membership.companyId,
      companyName: membership.company.name,
      role: membership.roleDefinition.code as MembershipRole,
      status: membership.status,
    }));
  }

  async selectCompany(
    userId: string,
    membershipId: string,
  ): Promise<IssuedCompanySession> {
    const membership = await this.memberships
      .createQueryBuilder('membership')
      .innerJoinAndSelect('membership.company', 'company')
      .innerJoinAndSelect('membership.user', 'user')
      .innerJoinAndSelect('membership.roleDefinition', 'role')
      .where('membership.id = :membershipId', { membershipId })
      .andWhere('membership.userId = :userId', { userId })
      .andWhere('membership.status = :membershipStatus', {
        membershipStatus: MembershipStatus.ACTIVE,
      })
      .andWhere('company.status = :companyStatus', {
        companyStatus: CompanyStatus.ACTIVE,
      })
      .andWhere('user.isActive = true')
      .andWhere('user.isApproved = true')
      .getOne();
    if (!membership) {
      throw new NotFoundException('Appartenance active introuvable.');
    }

    const sessionId = randomUUID();
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
    const accessToken = await this.tokens.signCompanySession(userId, sessionId);
    await this.sessions.save(
      this.sessions.create({
        id: sessionId,
        membershipId: membership.id,
        expiresAt,
        revokedAt: null,
      }),
    );

    return {
      accessToken,
      expiresAt,
      company: {
        id: membership.company.id,
        name: membership.company.name,
      },
      membership: {
        id: membership.id,
        role: membership.roleDefinition.code as MembershipRole,
      },
    };
  }

  async getCurrentCompany(context: CompanyRequestContext): Promise<{
    company: { id: string; name: string; logoDataUrl: string | null };
    membership: { id: string; role: MembershipRole };
  }> {
    const company = await this.dataSource.getRepository(Company).findOne({
      where: { id: context.companyId, status: CompanyStatus.ACTIVE },
      select: { id: true, name: true, logoDataUrl: true },
    });
    if (!company) throw new NotFoundException('Entreprise introuvable.');
    return {
      company: {
        id: company.id,
        name: company.name,
        logoDataUrl: company.logoDataUrl,
      },
      membership: { id: context.membershipId, role: context.role },
    };
  }

  async updateCompanyLogo(
    context: CompanyRequestContext,
    input: UpdateCompanyLogoDto,
  ): Promise<{ logoDataUrl: string }> {
    this.assertCanManageCompanySettings(context);
    validateImageDataUrl(
      input.logoDataUrl,
      MAX_COMPANY_LOGO_BYTES,
      'Le logo doit être une image PNG, JPEG ou WebP valide de 1 Mo maximum.',
    );
    const repository = this.dataSource.getRepository(Company);
    const company = await repository.findOneBy({
      id: context.companyId,
      status: CompanyStatus.ACTIVE,
    });
    if (!company) throw new NotFoundException('Entreprise introuvable.');
    company.logoDataUrl = input.logoDataUrl;
    await repository.save(company);
    return { logoDataUrl: company.logoDataUrl };
  }

  async removeCompanyLogo(
    context: CompanyRequestContext,
  ): Promise<{ logoDataUrl: null }> {
    this.assertCanManageCompanySettings(context);
    const result = await this.dataSource.getRepository(Company).update(
      { id: context.companyId, status: CompanyStatus.ACTIVE },
      { logoDataUrl: null },
    );
    if (result.affected !== 1) {
      throw new NotFoundException('Entreprise introuvable.');
    }
    return { logoDataUrl: null };
  }

  async revokeCompanySession(sessionId: string): Promise<void> {
    const result = await this.sessions.update(
      { id: sessionId, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
    if (result.affected !== 1) {
      throw new NotFoundException('Session entreprise introuvable.');
    }
  }

  private assertCanManageCompanySettings(context: CompanyRequestContext): void {
    if (!context.permissions?.includes(PermissionCode.companyLogoManage)) {
      throw new ForbiddenException(
        'Permission insuffisante pour gérer le logo.',
      );
    }
  }
}
