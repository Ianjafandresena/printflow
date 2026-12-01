var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { CompaniesModule } from '../companies/companies.module.js';
import { Product } from '../products/entities/product.entity.js';
import { StockMovement } from '../products/entities/stock-movement.entity.js';
import { PrintingJob } from '../printing/entities/printing-job.entity.js';
import { Supplier } from '../suppliers/entities/supplier.entity.js';
import { PurchaseOrder } from '../procurement/entities/purchase-order.entity.js';
import { PurchaseReceipt } from '../procurement/entities/purchase-receipt.entity.js';
import { PurchaseReceiptItem } from '../procurement/entities/purchase-receipt-item.entity.js';
import { StockBalance } from './entities/stock-balance.entity.js';
import { StockCountItem } from './entities/stock-count-item.entity.js';
import { StockCount } from './entities/stock-count.entity.js';
import { StockLocation } from './entities/stock-location.entity.js';
import { StockOperation } from './entities/stock-operation.entity.js';
import { StockOperationLine } from './entities/stock-operation-line.entity.js';
import { StockValueSnapshot } from './entities/stock-value-snapshot.entity.js';
import { StockController } from './stock.controller.js';
import { StockService } from './stock.service.js';
let StockModule = class StockModule {
};
StockModule = __decorate([
    Module({
        imports: [
            TypeOrmModule.forFeature([
                Product,
                StockMovement,
                StockLocation,
                StockBalance,
                StockOperation,
                StockOperationLine,
                StockCount,
                StockCountItem,
                StockValueSnapshot,
                PrintingJob,
                Supplier,
                PurchaseOrder,
                PurchaseReceipt,
                PurchaseReceiptItem,
            ]),
            AuthModule,
            CompaniesModule,
        ],
        controllers: [StockController],
        providers: [StockService],
        exports: [StockService, TypeOrmModule],
    })
], StockModule);
export { StockModule };
//# sourceMappingURL=stock.module.js.map