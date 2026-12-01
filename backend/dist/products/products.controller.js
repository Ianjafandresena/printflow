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
import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards, } from '@nestjs/common';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { hasPermission } from '../rbac/legacy-permissions.js';
import { CompanyOrLegacyAuthGuard, } from '../companies/company-or-legacy-auth.guard.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { ProductsService } from './products.service.js';
import { CreateStockAdjustmentDto } from './dto/create-stock-adjustment.dto.js';
let ProductsController = class ProductsController {
    products;
    constructor(products) {
        this.products = products;
    }
    findAll(includeInactive, request) {
        const canViewInactive = hasPermission(request.user.role, request.company, PermissionCode.productsReadInactive);
        return this.products.findAll(request.user, canViewInactive && includeInactive === 'true', request.company?.companyId, request.company);
    }
    findStockMovements(request, productId) {
        return this.products.findStockMovements(productId, request.company?.companyId);
    }
    create(input, request) {
        return this.products.create(input, request.user, request.company);
    }
    update(id, input, request) {
        return this.products.update(id, input, request.user, request.company);
    }
    adjustStock(id, input, request) {
        return this.products.adjustStock(id, input, request.user, request.company);
    }
};
__decorate([
    Get(),
    RequirePermissions(PermissionCode.productsRead),
    __param(0, Query('includeInactive')),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "findAll", null);
__decorate([
    Get('stock-movements'),
    RequirePermissions(PermissionCode.stockMovementsRead),
    __param(0, Req()),
    __param(1, Query('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "findStockMovements", null);
__decorate([
    Post(),
    RequirePermissions(PermissionCode.productsCreate),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateProductDto, Object]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "create", null);
__decorate([
    Patch(':id'),
    RequirePermissions(PermissionCode.productsUpdate),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateProductDto, Object]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "update", null);
__decorate([
    Post(':id/stock-adjustments'),
    RequirePermissions(PermissionCode.stockAdjust),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateStockAdjustmentDto, Object]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "adjustStock", null);
ProductsController = __decorate([
    Controller('products'),
    UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard),
    __metadata("design:paramtypes", [ProductsService])
], ProductsController);
export { ProductsController };
//# sourceMappingURL=products.controller.js.map