var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { PrintingJob } from '../printing/entities/printing-job.entity.js';
import { PrintingModule } from '../printing/printing.module.js';
import { Sale } from '../sales/entities/sale.entity.js';
import { SalesModule } from '../sales/sales.module.js';
import { User } from '../users/entities/user.entity.js';
import { UsersModule } from '../users/users.module.js';
import { CompaniesModule } from '../companies/companies.module.js';
import { CompanyMembership } from '../companies/entities/company-membership.entity.js';
import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';
let DashboardModule = class DashboardModule {
};
DashboardModule = __decorate([
    Module({
        imports: [
            TypeOrmModule.forFeature([Sale, PrintingJob, User, CompanyMembership]),
            AuthModule,
            SalesModule,
            PrintingModule,
            UsersModule,
            CompaniesModule,
        ],
        controllers: [DashboardController],
        providers: [DashboardService],
    })
], DashboardModule);
export { DashboardModule };
//# sourceMappingURL=dashboard.module.js.map