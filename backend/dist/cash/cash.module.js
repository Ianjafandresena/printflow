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
import { SaleRefund } from '../sales/entities/sale-refund.entity.js';
import { Sale } from '../sales/entities/sale.entity.js';
import { CashController } from './cash.controller.js';
import { CashMovement } from './entities/cash-movement.entity.js';
import { CashSession } from './entities/cash-session.entity.js';
import { CashService } from './cash.service.js';
import { PrintingRefund } from '../printing/entities/printing-refund.entity.js';
import { CompaniesModule } from '../companies/companies.module.js';
let CashModule = class CashModule {
};
CashModule = __decorate([
    Module({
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
], CashModule);
export { CashModule };
//# sourceMappingURL=cash.module.js.map