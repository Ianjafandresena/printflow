import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Request } from 'express';
import { Repository } from 'typeorm';
import { PlatformAdminStatus } from './company.enums.js';
import { PlatformAdminSession } from './entities/platform-admin-session.entity.js';
import { SaasTokenService } from './saas-token.service.js';

export interface PlatformAdminRequestContext {
  platformAdminAccountId: string;
  userId: string;
  sessionId: string;
  roleId: string;
  roleCode: string;
  permissions: string[];
}

interface PlatformRequest extends Request {
  platformAdmin?: PlatformAdminRequestContext;
}

@Injectable()
export class PlatformAdminGuard implements CanActivate {
  constructor(
    @InjectRepository(PlatformAdminSession)
    private readonly sessions: Repository<PlatformAdminSession>,
    private readonly tokens: SaasTokenService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<PlatformRequest>();
    const token = request.cookies?.platform_token;
    if (!token) throw new UnauthorizedException('Session plateforme requise.');

    let payload: Awaited<ReturnType<SaasTokenService['verifyPlatformSession']>>;
    try {
      payload = await this.tokens.verifyPlatformSession(token);
    } catch {
      throw new UnauthorizedException('Session plateforme invalide ou expirée.');
    }
    if (!payload.sub || !payload.sid) {
      throw new UnauthorizedException('Session plateforme invalide.');
    }

    const session = await this.sessions
      .createQueryBuilder('session')
      .innerJoinAndSelect('session.platformAdminAccount', 'platformAdmin')
      .innerJoinAndSelect('platformAdmin.user', 'user')
      .innerJoinAndSelect('platformAdmin.roleDefinition', 'role')
      .leftJoinAndSelect('role.rolePermissions', 'rolePermission')
      .leftJoinAndSelect('rolePermission.permission', 'permission')
      .where('session.id = :sessionId', { sessionId: payload.sid })
      .andWhere('session.revokedAt IS NULL')
      .andWhere('session.expiresAt > :now', { now: new Date() })
      .andWhere('user.id = :userId', { userId: payload.sub })
      .getOne();
    if (
      !session ||
      session.platformAdminAccount.status !== PlatformAdminStatus.ACTIVE ||
      !session.platformAdminAccount.user.isActive ||
      !session.platformAdminAccount.user.isApproved
    ) {
      throw new UnauthorizedException('Compte plateforme inactif.');
    }

    request.platformAdmin = {
      platformAdminAccountId: session.platformAdminAccount.id,
      userId: session.platformAdminAccount.userId,
      sessionId: session.id,
      roleId: session.platformAdminAccount.roleId,
      roleCode: session.platformAdminAccount.roleDefinition.code,
      permissions: [
        ...new Set(
          session.platformAdminAccount.roleDefinition.rolePermissions
            .filter(
              (rolePermission) =>
                rolePermission.scope === rolePermission.permission.scope,
            )
            .map((rolePermission) => rolePermission.permission.code),
        ),
      ],
    };
    return true;
  }
}
