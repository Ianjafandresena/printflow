import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Request } from 'express';
import { Repository } from 'typeorm';
import { CompanySession } from './entities/company-session.entity.js';
import { MembershipRole, MembershipStatus, CompanyStatus } from './company.enums.js';
import { SaasTokenService } from './saas-token.service.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { UserRole } from '../users/user-role.enum.js';

export interface CompanyRequestContext {
  companyId: string;
  companyName: string;
  membershipId: string;
  sessionId: string;
  userId: string;
  role: MembershipRole;
  roleId?: string;
  permissions?: string[];
  isPrimaryOwner?: boolean;
}

interface CompanyRequest extends Request {
  company?: CompanyRequestContext;
  user?: AuthenticatedUser;
}

@Injectable()
export class CompanyAuthGuard implements CanActivate {
  constructor(
    @InjectRepository(CompanySession)
    private readonly sessions: Repository<CompanySession>,
    private readonly tokens: SaasTokenService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<CompanyRequest>();
    const token = request.cookies?.company_token;
    if (!token) throw new UnauthorizedException('Contexte entreprise requis.');

    let payload: Awaited<ReturnType<SaasTokenService['verifyCompanySession']>>;
    try {
      payload = await this.tokens.verifyCompanySession(token);
    } catch {
      throw new UnauthorizedException('Session entreprise invalide ou expirée.');
    }
    if (!payload.sub || !payload.sid) {
      throw new UnauthorizedException('Session entreprise invalide.');
    }

    const session = await this.sessions
      .createQueryBuilder('session')
      .innerJoinAndSelect('session.membership', 'membership')
      .innerJoinAndSelect('membership.company', 'company')
      .innerJoinAndSelect('membership.user', 'user')
      .innerJoinAndSelect('membership.roleDefinition', 'role')
      .leftJoinAndSelect('role.rolePermissions', 'rolePermission')
      .leftJoinAndSelect('rolePermission.permission', 'permission')
      .where('session.id = :sessionId', { sessionId: payload.sid })
      .andWhere('session.revokedAt IS NULL')
      .andWhere('session.expiresAt > :now', { now: new Date() })
      .andWhere('user.id = :userId', { userId: payload.sub })
      .getOne();

    if (
      !session ||
      session.membership.status !== MembershipStatus.ACTIVE ||
      session.membership.company.status !== CompanyStatus.ACTIVE ||
      !session.membership.user.isActive ||
      !session.membership.user.isApproved
    ) {
      throw new UnauthorizedException(
        'Compte, appartenance ou entreprise inactif.',
      );
    }

    request.company = {
      companyId: session.membership.companyId,
      companyName: session.membership.company.name,
      membershipId: session.membership.id,
      sessionId: session.id,
      userId: session.membership.userId,
      role: session.membership.roleDefinition.code as MembershipRole,
      roleId: session.membership.roleId,
      permissions: [
        ...new Set(
          session.membership.roleDefinition.rolePermissions
            .filter(
              (rolePermission) =>
                rolePermission.scope === rolePermission.permission.scope,
            )
            .map((rolePermission) => rolePermission.permission.code),
        ),
      ],
      isPrimaryOwner: session.membership.roleDefinition.isPrimaryOwner,
    };
    request.user = {
      id: session.membership.user.id,
      email: session.membership.user.email,
      firstName: session.membership.user.firstName,
      lastName: session.membership.user.lastName,
      avatarDataUrl: session.membership.user.avatarDataUrl,
      role:
        session.membership.roleDefinition.code === MembershipRole.EMPLOYEE
          ? UserRole.EMPLOYEE
          : session.membership.roleDefinition.code === MembershipRole.MANAGER
            ? UserRole.MANAGER
            : UserRole.ADMIN,
    };
    return true;
  }
}
