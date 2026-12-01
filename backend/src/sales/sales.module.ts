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

@Module({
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
export class SalesModule {}
