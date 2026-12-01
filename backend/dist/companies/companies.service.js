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
import { ForbiddenException, Injectable, NotFoundException, UnauthorizedException, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { DataSource, IsNull, Repository } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import { CompanyStatus, MembershipRole, MembershipStatus, } from './company.enums.js';
import { Company } from './entities/company.entity.js';
import { CompanyMembership } from './entities/company-membership.entity.js';
import { CompanySession } from './entities/company-session.entity.js';
import { SaasTokenService } from './saas-token.service.js';
import { validateImageDataUrl } from '../common/utils/image-data-url.js';
import { Role } from '../rbac/entities/role.entity.js';
import { RoleScope } from '../rbac/role-scope.enum.js';
import { PermissionCode } from '../rbac/permission-codes.js';
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
const MAX_COMPANY_LOGO_BYTES = 1024 * 1024;
let CompaniesService = class CompaniesService {
    dataSource;
    memberships;
    sessions;
    tokens;
    constructor(dataSource, memberships, sessions, tokens) {
        this.dataSource = dataSource;
        this.memberships = memberships;
        this.sessions = sessions;
        this.tokens = tokens;
    }
    async createCompany(userId, name) {
        const cleanName = name.trim();
        if (!cleanName)
            throw new ForbiddenException('Le nom de l’entreprise est requis.');
        return this.dataSource.transaction(async (manager) => {
            const users = manager.getRepository(User);
            const user = await users.findOneBy({
                id: userId,
                isActive: true,
                isApproved: true,
            });
            if (!user)
                throw new UnauthorizedException('Compte inactif.');
            if (!user.requiresCompanyContext) {
                user.requiresCompanyContext = true;
                await users.save(user);
            }
            const company = await manager.getRepository(Company).save(manager.getRepository(Company).create({
                name: cleanName,
                status: CompanyStatus.ACTIVE,
            }));
            const ownerRole = await manager.getRepository(Role).findOneBy({
                code: MembershipRole.OWNER,
                scope: RoleScope.COMPANY,
            });
            if (!ownerRole) {
                throw new Error('The required COMPANY OWNER role is not seeded.');
            }
            await manager.getRepository(CompanyMembership).save(manager.getRepository(CompanyMembership).create({
                companyId: company.id,
                userId,
                role: MembershipRole.OWNER,
                roleId: ownerRole.id,
                roleScope: RoleScope.COMPANY,
                status: MembershipStatus.ACTIVE,
            }));
            return { id: company.id, name: company.name, role: MembershipRole.OWNER };
        });
    }
    async listMemberships(userId) {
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
            role: membership.roleDefinition.code,
            status: membership.status,
        }));
    }
    async selectCompany(userId, membershipId) {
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
        await this.sessions.save(this.sessions.create({
            id: sessionId,
            membershipId: membership.id,
            expiresAt,
            revokedAt: null,
        }));
        return {
            accessToken,
            expiresAt,
            company: {
                id: membership.company.id,
                name: membership.company.name,
            },
            membership: {
                id: membership.id,
                role: membership.roleDefinition.code,
            },
        };
    }
    async getCurrentCompany(context) {
        const company = await this.dataSource.getRepository(Company).findOne({
            where: { id: context.companyId, status: CompanyStatus.ACTIVE },
            select: { id: true, name: true, logoDataUrl: true },
        });
        if (!company)
            throw new NotFoundException('Entreprise introuvable.');
        return {
            company: {
                id: company.id,
                name: company.name,
                logoDataUrl: company.logoDataUrl,
            },
            membership: { id: context.membershipId, role: context.role },
        };
    }
    async updateCompanyLogo(context, input) {
        this.assertCanManageCompanySettings(context);
        validateImageDataUrl(input.logoDataUrl, MAX_COMPANY_LOGO_BYTES, 'Le logo doit être une image PNG, JPEG ou WebP valide de 1 Mo maximum.');
        const repository = this.dataSource.getRepository(Company);
        const company = await repository.findOneBy({
            id: context.companyId,
            status: CompanyStatus.ACTIVE,
        });
        if (!company)
            throw new NotFoundException('Entreprise introuvable.');
        company.logoDataUrl = input.logoDataUrl;
        await repository.save(company);
        return { logoDataUrl: company.logoDataUrl };
    }
    async removeCompanyLogo(context) {
        this.assertCanManageCompanySettings(context);
        const result = await this.dataSource.getRepository(Company).update({ id: context.companyId, status: CompanyStatus.ACTIVE }, { logoDataUrl: null });
        if (result.affected !== 1) {
            throw new NotFoundException('Entreprise introuvable.');
        }
        return { logoDataUrl: null };
    }
    async revokeCompanySession(sessionId) {
        const result = await this.sessions.update({ id: sessionId, revokedAt: IsNull() }, { revokedAt: new Date() });
        if (result.affected !== 1) {
            throw new NotFoundException('Session entreprise introuvable.');
        }
    }
    assertCanManageCompanySettings(context) {
        if (!context.permissions?.includes(PermissionCode.companyLogoManage)) {
            throw new ForbiddenException('Permission insuffisante pour gérer le logo.');
        }
    }
};
CompaniesService = __decorate([
    Injectable(),
    __param(1, InjectRepository(CompanyMembership)),
    __param(2, InjectRepository(CompanySession)),
    __metadata("design:paramtypes", [DataSource,
        Repository,
        Repository,
        SaasTokenService])
], CompaniesService);
export { CompaniesService };
//# sourceMappingURL=companies.service.js.map