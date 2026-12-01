var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Injectable, UnauthorizedException, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PlatformAdminStatus } from './company.enums.js';
import { PlatformAdminSession } from './entities/platform-admin-session.entity.js';
import { SaasTokenService } from './saas-token.service.js';
let PlatformAdminGuard = class PlatformAdminGuard {
    sessions;
    tokens;
    constructor(sessions, tokens) {
        this.sessions = sessions;
        this.tokens = tokens;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const token = request.cookies?.platform_token;
        if (!token)
            throw new UnauthorizedException('Session plateforme requise.');
        let payload;
        try {
            payload = await this.tokens.verifyPlatformSession(token);
        }
        catch {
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
        if (!session ||
            session.platformAdminAccount.status !== PlatformAdminStatus.ACTIVE ||
            !session.platformAdminAccount.user.isActive ||
            !session.platformAdminAccount.user.isApproved) {
            throw new UnauthorizedException('Compte plateforme inactif.');
        }
        request.platformAdmin = {
            platformAdminAccountId: session.platformAdminAccount.id,
            userId: session.platformAdminAccount.userId,
            sessionId: session.id,
            roleId: session.platformAdminAccount.roleId,
            roleCode: session.platformAdminAccount.roleDefinition.code,
            permissions: [
                ...new Set(session.platformAdminAccount.roleDefinition.rolePermissions
                    .filter((rolePermission) => rolePermission.scope === rolePermission.permission.scope)
                    .map((rolePermission) => rolePermission.permission.code)),
            ],
        };
        return true;
    }
};
PlatformAdminGuard = __decorate([
    Injectable(),
    __param(0, InjectRepository(PlatformAdminSession)),
    __metadata("design:paramtypes", [Repository,
        SaasTokenService])
], PlatformAdminGuard);
export { PlatformAdminGuard };
//# sourceMappingURL=platform-admin.guard.js.map