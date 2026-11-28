import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Product } from '../products/entities/product.entity.js';
import { ProductsModule } from '../products/products.module.js';
import { SupplierCatalogItem } from '../suppliers/entities/supplier-catalog-item.entity.js';
import { SuppliersModule } from '../suppliers/suppliers.module.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { PurchaseOrderItem } from './entities/purchase-order-item.entity.js';
import { PurchaseOrder } from './entities/purchase-order.entity.js';
import { ProcurementController } from './procurement.controller.js';
import { ProcurementService } from './procurement.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PurchaseOrder,
      PurchaseOrderItem,
      SupplierCatalogItem,
      Product,
    ]),
    AuthModule,
    ProductsModule,
    SuppliersModule,
  ],
  controllers: [ProcurementController],
  providers: [ProcurementService, RolesGuard],
  exports: [ProcurementService, TypeOrmModule],
})
export class ProcurementModule {}
