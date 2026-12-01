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
import { ConflictException, Injectable, NotFoundException, UnauthorizedException, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { DataSource, IsNull, Repository } from 'typeorm';
import { MembershipStatus, PlatformAdminStatus, } from './company.enums.js';
import { Company } from './entities/company.entity.js';
import { CompanyMembership } from './entities/company-membership.entity.js';
import { PlatformAdminAccount } from './entities/platform-admin-account.entity.js';
import { PlatformAdminSession } from './entities/platform-admin-session.entity.js';
import { SaasTokenService } from './saas-token.service.js';
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
let PlatformAdminService = class PlatformAdminService {
    dataSource;
    accounts;
    sessions;
    tokens;
    constructor(dataSource, accounts, sessions, tokens) {
        this.dataSource = dataSource;
        this.accounts = accounts;
        this.sessions = sessions;
        this.tokens = tokens;
    }
    async login(input) {
        if (Buffer.byteLength(input.password, 'utf8') > 72) {
            throw new UnauthorizedException('Adresse e-mail ou mot de passe invalide.');
        }
        const account = await this.accounts
            .createQueryBuilder('account')
            .innerJoinAndSelect('account.user', 'user')
            .addSelect('user.passwordHash')
            .where('user.email = :email', { email: input.email })
            .andWhere('account.status = :status', {
            status: PlatformAdminStatus.ACTIVE,
        })
            .getOne();
        if (!account ||
            !account.user.isActive ||
            !account.user.isApproved ||
            !(await bcrypt.compare(input.password, account.user.passwordHash))) {
            throw new UnauthorizedException('Adresse e-mail ou mot de passe invalide.');
        }
        const sessionId = randomUUID();
        const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
        const accessToken = await this.tokens.signPlatformSession(account.userId, sessionId);
        await this.sessions.save(this.sessions.create({
            id: sessionId,
            platformAdminAccountId: account.id,
            expiresAt,
            revokedAt: null,
        }));
        return {
            accessToken,
            expiresAt,
            user: {
                id: account.user.id,
                email: account.user.email,
                firstName: account.user.firstName,
                lastName: account.user.lastName,
            },
        };
    }
    async logout(sessionId) {
        await this.sessions.update({ id: sessionId, revokedAt: IsNull() }, { revokedAt: new Date() });
    }
    async listCompanies() {
        const companies = await this.dataSource
            .getRepository(Company)
            .find({ order: { name: 'ASC' } });
        const counts = await this.dataSource
            .getRepository(CompanyMembership)
            .createQueryBuilder('membership')
            .select('membership.companyId', 'companyId')
            .addSelect('COUNT(*)::int', 'used')
            .innerJoin('membership.roleDefinition', 'role')
            .where('role.isPrimaryOwner = false')
            .andWhere('membership.status <> :revoked', {
            revoked: MembershipStatus.REVOKED,
        })
            .groupBy('membership.companyId')
            .getRawMany();
        const usedByCompany = new Map(counts.map(({ companyId, used }) => [companyId, Number(used)]));
        return companies.map((company) => {
            const membersUsed = usedByCompany.get(company.id) ?? 0;
            return {
                id: company.id,
                name: company.name,
                status: company.status,
                memberLimit: company.memberLimit,
                membersUsed,
                membersAvailable: Math.max(0, company.memberLimit - membersUsed),
            };
        });
    }
    async updateCompanyQuota(companyId, input) {
        return this.dataSource.transaction(async (manager) => {
            const company = await manager
                .createQueryBuilder(Company, 'company')
                .setLock('pessimistic_write')
                .where('company.id = :companyId', { companyId })
                .getOne();
            if (!company)
                throw new NotFoundException('Entreprise introuvable.');
            const membersUsed = await manager
                .createQueryBuilder(CompanyMembership, 'membership')
                .innerJoin('membership.roleDefinition', 'role')
                .where('membership.companyId = :companyId', { companyId })
                .andWhere('role.isPrimaryOwner = false')
                .andWhere('membership.status <> :revoked', {
                revoked: MembershipStatus.REVOKED,
            })
                .getCount();
            if (input.memberLimit < membersUsed) {
                throw new ConflictException(`La limite ne peut pas être inférieure aux ${membersUsed} places utilisées.`);
            }
            company.memberLimit = input.memberLimit;
            await manager.getRepository(Company).save(company);
            return {
                id: company.id,
                memberLimit: company.memberLimit,
                membersUsed,
                membersAvailable: company.memberLimit - membersUsed,
            };
        });
    }
};
PlatformAdminService = __decorate([
    Injectable(),
    __param(1, InjectRepository(PlatformAdminAccount)),
    __param(2, InjectRepository(PlatformAdminSession)),
    __metadata("design:paramtypes", [DataSource,
        Repository,
        Repository,
        SaasTokenService])
], PlatformAdminService);
export { PlatformAdminService };
//# sourceMappingURL=platform-admin.service.js.map