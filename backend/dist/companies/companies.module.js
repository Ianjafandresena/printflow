var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { CompanyAuthGuard } from './company-auth.guard.js';
import { CompaniesController } from './companies.controller.js';
import { CompaniesService } from './companies.service.js';
import { CompanyMembershipsController } from './company-memberships.controller.js';
import { CompanyMembershipsService } from './company-memberships.service.js';
import { Company } from './entities/company.entity.js';
import { CompanyMembership } from './entities/company-membership.entity.js';
import { CompanySession } from './entities/company-session.entity.js';
import { PlatformAdminAccount } from './entities/platform-admin-account.entity.js';
import { PlatformAdminSession } from './entities/platform-admin-session.entity.js';
import { PlatformAdminGuard } from './platform-admin.guard.js';
import { SaasTokenService } from './saas-token.service.js';
import { SaasCompanyContextGuard } from './saas-company-context.guard.js';
import { CompanyOrLegacyAuthGuard } from './company-or-legacy-auth.guard.js';
import { PlatformAdminController } from './platform-admin.controller.js';
import { PlatformAdminService } from './platform-admin.service.js';
import { RbacModule } from '../rbac/rbac.module.js';
let CompaniesModule = class CompaniesModule {
};
CompaniesModule = __decorate([
    Module({
        imports: [
            AuthModule,
            RbacModule,
            TypeOrmModule.forFeature([
                Company,
                CompanyMembership,
                CompanySession,
                PlatformAdminAccount,
                PlatformAdminSession,
            ]),
        ],
        controllers: [
            CompaniesController,
            CompanyMembershipsController,
            PlatformAdminController,
        ],
        providers: [
            CompaniesService,
            CompanyMembershipsService,
            PlatformAdminService,
            SaasTokenService,
            CompanyAuthGuard,
            PlatformAdminGuard,
            SaasCompanyContextGuard,
            CompanyOrLegacyAuthGuard,
        ],
        exports: [
            TypeOrmModule,
            CompaniesService,
            CompanyMembershipsService,
            SaasTokenService,
            CompanyAuthGuard,
            PlatformAdminGuard,
            SaasCompanyContextGuard,
            CompanyOrLegacyAuthGuard,
        ],
    })
], CompaniesModule);
export { CompaniesModule };
//# sourceMappingURL=companies.module.js.map