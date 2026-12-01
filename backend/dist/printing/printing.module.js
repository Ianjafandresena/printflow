var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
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
let PrintingModule = class PrintingModule {
};
PrintingModule = __decorate([
    Module({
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
], PrintingModule);
export { PrintingModule };
//# sourceMappingURL=printing.module.js.map