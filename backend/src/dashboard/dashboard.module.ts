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

@Module({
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
export class DashboardModule {}
