var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { ProductCategory } from './entities/product-category.entity.js';
import { ProductCategoriesController } from './product-categories.controller.js';
import { ProductCategoriesService } from './product-categories.service.js';
import { CompaniesModule } from '../companies/companies.module.js';
let ProductCategoriesModule = class ProductCategoriesModule {
};
ProductCategoriesModule = __decorate([
    Module({
        imports: [
            TypeOrmModule.forFeature([ProductCategory]),
            AuthModule,
            CompaniesModule,
        ],
        controllers: [ProductCategoriesController],
        providers: [ProductCategoriesService],
        exports: [ProductCategoriesService, TypeOrmModule],
    })
], ProductCategoriesModule);
export { ProductCategoriesModule };
//# sourceMappingURL=product-categories.module.js.map