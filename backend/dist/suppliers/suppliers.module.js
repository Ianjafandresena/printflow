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
import { SupplierCatalogItem } from './entities/supplier-catalog-item.entity.js';
import { Supplier } from './entities/supplier.entity.js';
import { SuppliersController } from './suppliers.controller.js';
import { SuppliersService } from './suppliers.service.js';
let SuppliersModule = class SuppliersModule {
};
SuppliersModule = __decorate([
    Module({
        imports: [
            TypeOrmModule.forFeature([Supplier, SupplierCatalogItem, Product]),
            ProductsModule,
            AuthModule,
            CompaniesModule,
        ],
        controllers: [SuppliersController],
        providers: [SuppliersService],
        exports: [SuppliersService, TypeOrmModule],
    })
], SuppliersModule);
export { SuppliersModule };
//# sourceMappingURL=suppliers.module.js.map