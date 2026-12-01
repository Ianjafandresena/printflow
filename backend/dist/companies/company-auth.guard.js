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
import { CompanySession } from './entities/company-session.entity.js';
import { MembershipRole, MembershipStatus, CompanyStatus } from './company.enums.js';
import { SaasTokenService } from './saas-token.service.js';
import { UserRole } from '../users/user-role.enum.js';
let CompanyAuthGuard = class CompanyAuthGuard {
    sessions;
    tokens;
    constructor(sessions, tokens) {
        this.sessions = sessions;
        this.tokens = tokens;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const token = request.cookies?.company_token;
        if (!token)
            throw new UnauthorizedException('Contexte entreprise requis.');
        let payload;
        try {
            payload = await this.tokens.verifyCompanySession(token);
        }
        catch {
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
        if (!session ||
            session.membership.status !== MembershipStatus.ACTIVE ||
            session.membership.company.status !== CompanyStatus.ACTIVE ||
            !session.membership.user.isActive ||
            !session.membership.user.isApproved) {
            throw new UnauthorizedException('Compte, appartenance ou entreprise inactif.');
        }
        request.company = {
            companyId: session.membership.companyId,
            companyName: session.membership.company.name,
            membershipId: session.membership.id,
            sessionId: session.id,
            userId: session.membership.userId,
            role: session.membership.roleDefinition.code,
            roleId: session.membership.roleId,
            permissions: [
                ...new Set(session.membership.roleDefinition.rolePermissions
                    .filter((rolePermission) => rolePermission.scope === rolePermission.permission.scope)
                    .map((rolePermission) => rolePermission.permission.code)),
            ],
            isPrimaryOwner: session.membership.roleDefinition.isPrimaryOwner,
        };
        request.user = {
            id: session.membership.user.id,
            email: session.membership.user.email,
            firstName: session.membership.user.firstName,
            lastName: session.membership.user.lastName,
            avatarDataUrl: session.membership.user.avatarDataUrl,
            role: session.membership.roleDefinition.code === MembershipRole.EMPLOYEE
                ? UserRole.EMPLOYEE
                : session.membership.roleDefinition.code === MembershipRole.MANAGER
                    ? UserRole.MANAGER
                    : UserRole.ADMIN,
        };
        return true;
    }
};
CompanyAuthGuard = __decorate([
    Injectable(),
    __param(0, InjectRepository(CompanySession)),
    __metadata("design:paramtypes", [Repository,
        SaasTokenService])
], CompanyAuthGuard);
export { CompanyAuthGuard };
//# sourceMappingURL=company-auth.guard.js.map