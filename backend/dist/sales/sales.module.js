var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Product } from '../products/entities/product.entity.js';
import { ProductsModule } from '../products/products.module.js';
import { CashModule } from '../cash/cash.module.js';
import { SaleItem } from './entities/sale-item.entity.js';
import { Sale } from './entities/sale.entity.js';
import { SaleRefund } from './entities/sale-refund.entity.js';
import { StockMovement } from '../products/entities/stock-movement.entity.js';
import { SalesController } from './sales.controller.js';
import { SalesService } from './sales.service.js';
import { CompaniesModule } from '../companies/companies.module.js';
let SalesModule = class SalesModule {
};
SalesModule = __decorate([
    Module({
        imports: [
            TypeOrmModule.forFeature([Sale, SaleItem, SaleRefund, Product, StockMovement]),
            AuthModule,
            ProductsModule,
            CashModule,
            CompaniesModule,
        ],
        controllers: [SalesController],
        providers: [SalesService],
        exports: [SalesService, TypeOrmModule],
    })
], SalesModule);
export { SalesModule };
//# sourceMappingURL=sales.module.js.map