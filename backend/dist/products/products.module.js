var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Product } from './entities/product.entity.js';
import { StockMovement } from './entities/stock-movement.entity.js';
import { ProductCategory } from '../product-categories/entities/product-category.entity.js';
import { ProductsController } from './products.controller.js';
import { ProductsService } from './products.service.js';
import { CompaniesModule } from '../companies/companies.module.js';
let ProductsModule = class ProductsModule {
};
ProductsModule = __decorate([
    Module({
        imports: [
            TypeOrmModule.forFeature([Product, ProductCategory, StockMovement]),
            AuthModule,
            CompaniesModule,
        ],
        controllers: [ProductsController],
        providers: [ProductsService],
        exports: [ProductsService, TypeOrmModule],
    })
], ProductsModule);
export { ProductsModule };
//# sourceMappingURL=products.module.js.map