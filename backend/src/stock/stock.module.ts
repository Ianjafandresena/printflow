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

@Module({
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
export class StockModule {}
