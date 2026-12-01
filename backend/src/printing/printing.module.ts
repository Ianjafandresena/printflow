import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { PrintingController } from './printing.controller.js';
import { PrintingJob } from './entities/printing-job.entity.js';
import { PrintingService } from './printing.service.js';
import { PrintingRate } from './entities/printing-rate.entity.js';
import { PrintingRatesController } from './printing-rates.controller.js';
import { PrintingRatesService } from './printing-rates.service.js';
import { CashModule } from '../cash/cash.module.js';
import { PrintingRefund } from './entities/printing-refund.entity.js';
import { CompaniesModule } from '../companies/companies.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([PrintingJob, PrintingRate, PrintingRefund]),
    AuthModule,
    CashModule,
    CompaniesModule,
  ],
  controllers: [PrintingController, PrintingRatesController],
  providers: [PrintingService, PrintingRatesService],
  exports: [PrintingService, TypeOrmModule],
})
export class PrintingModule {}
