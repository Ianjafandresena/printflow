var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards, } from '@nestjs/common';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { CompanyOrLegacyAuthGuard } from '../companies/company-or-legacy-auth.guard.js';
import { CreateProductCategoryDto } from './dto/create-product-category.dto.js';
import { UpdateProductCategoryDto } from './dto/update-product-category.dto.js';
import { ProductCategoriesService } from './product-categories.service.js';
let ProductCategoriesController = class ProductCategoriesController {
    categories;
    constructor(categories) {
        this.categories = categories;
    }
    findAll(request) {
        return this.categories.findAll(request.company?.companyId);
    }
    create(input, request) {
        return this.categories.create(input, request.company?.companyId);
    }
    update(id, input, request) {
        return this.categories.update(id, input, request.company?.companyId);
    }
    remove(id, request) {
        return this.categories.remove(id, request.company?.companyId);
    }
};
__decorate([
    Get(),
    RequirePermissions(PermissionCode.categoriesRead),
    __param(0, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProductCategoriesController.prototype, "findAll", null);
__decorate([
    Post(),
    RequirePermissions(PermissionCode.categoriesCreate),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateProductCategoryDto, Object]),
    __metadata("design:returntype", Promise)
], ProductCategoriesController.prototype, "create", null);
__decorate([
    Patch(':id'),
    RequirePermissions(PermissionCode.categoriesUpdate),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateProductCategoryDto, Object]),
    __metadata("design:returntype", Promise)
], ProductCategoriesController.prototype, "update", null);
__decorate([
    Delete(':id'),
    RequirePermissions(PermissionCode.categoriesDelete),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ProductCategoriesController.prototype, "remove", null);
ProductCategoriesController = __decorate([
    Controller('product-categories'),
    UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard),
    __metadata("design:paramtypes", [ProductCategoriesService])
], ProductCategoriesController);
export { ProductCategoriesController };
//# sourceMappingURL=product-categories.controller.js.map