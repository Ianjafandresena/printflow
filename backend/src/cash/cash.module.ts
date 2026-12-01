import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { PrintingJob } from '../printing/entities/printing-job.entity.js';
import { SaleRefund } from '../sales/entities/sale-refund.entity.js';
import { Sale } from '../sales/entities/sale.entity.js';
import { CashController } from './cash.controller.js';
import { CashMovement } from './entities/cash-movement.entity.js';
import { CashSession } from './entities/cash-session.entity.js';
import { CashService } from './cash.service.js';
import { PrintingRefund } from '../printing/entities/printing-refund.entity.js';
import { CompaniesModule } from '../companies/companies.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CashSession,
      CashMovement,
      Sale,
      PrintingJob,
      SaleRefund,
      PrintingRefund,
    ]),
    AuthModule,
    CompaniesModule,
  ],
  controllers: [CashController],
  providers: [CashService],
  exports: [CashService, TypeOrmModule],
})
export class CashModule {}
