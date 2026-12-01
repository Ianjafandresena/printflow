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
import { ProductsModule } from '../products/products.module.js';
import { SupplierCatalogItem } from '../suppliers/entities/supplier-catalog-item.entity.js';
import { SuppliersModule } from '../suppliers/suppliers.module.js';
import { CashMovement } from '../cash/entities/cash-movement.entity.js';
import { CashSession } from '../cash/entities/cash-session.entity.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { PurchaseOrderItem } from './entities/purchase-order-item.entity.js';
import { PurchaseOrder } from './entities/purchase-order.entity.js';
import { PurchaseReceipt } from './entities/purchase-receipt.entity.js';
import { PurchaseReceiptItem } from './entities/purchase-receipt-item.entity.js';
import { SupplierInvoice } from './entities/supplier-invoice.entity.js';
import { SupplierPayment } from './entities/supplier-payment.entity.js';
import { ProcurementController } from './procurement.controller.js';
import { ProcurementService } from './procurement.service.js';
let ProcurementModule = class ProcurementModule {
};
ProcurementModule = __decorate([
    Module({
        imports: [
            TypeOrmModule.forFeature([
                PurchaseOrder,
                PurchaseOrderItem,
                SupplierCatalogItem,
                Product,
                PurchaseReceipt,
                PurchaseReceiptItem,
                SupplierInvoice,
                SupplierPayment,
                CashMovement,
                CashSession,
            ]),
            AuthModule,
            CompaniesModule,
            ProductsModule,
            SuppliersModule,
        ],
        controllers: [ProcurementController],
        providers: [ProcurementService, RolesGuard],
        exports: [ProcurementService, TypeOrmModule],
    })
], ProcurementModule);
export { ProcurementModule };
//# sourceMappingURL=procurement.module.js.map