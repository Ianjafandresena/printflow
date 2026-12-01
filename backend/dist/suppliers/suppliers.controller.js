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
import { CompanyOrLegacyAuthGuard } from '../companies/company-or-legacy-auth.guard.js';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { CatalogItemDto } from './dto/catalog-item.dto.js';
import { CreateSupplierDto } from './dto/create-supplier.dto.js';
import { UpdateCatalogItemDto } from './dto/update-catalog-item.dto.js';
import { UpdateSupplierDto } from './dto/update-supplier.dto.js';
import { SuppliersService } from './suppliers.service.js';
let SuppliersController = class SuppliersController {
    suppliers;
    constructor(suppliers) {
        this.suppliers = suppliers;
    }
    findAll(includeInactive, request) {
        return this.suppliers.findAll(includeInactive === 'true', request.company);
    }
    create(input, request) {
        return this.suppliers.create(input, request.company);
    }
    update(id, input, request) {
        return this.suppliers.update(id, input, request.company);
    }
    findCatalog(id, request) {
        return this.suppliers.findCatalog(id, request.company);
    }
    addCatalogItem(id, input, request) {
        return this.suppliers.addCatalogItem(id, input, request.company);
    }
    updateCatalogItem(id, itemId, input, request) {
        return this.suppliers.updateCatalogItem(id, itemId, input, request.company);
    }
};
__decorate([
    Get(),
    RequirePermissions(PermissionCode.suppliersRead),
    __param(0, Query('includeInactive')),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SuppliersController.prototype, "findAll", null);
__decorate([
    Post(),
    RequirePermissions(PermissionCode.suppliersCreate),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateSupplierDto, Object]),
    __metadata("design:returntype", Promise)
], SuppliersController.prototype, "create", null);
__decorate([
    Patch(':id'),
    RequirePermissions(PermissionCode.suppliersUpdate),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateSupplierDto, Object]),
    __metadata("design:returntype", Promise)
], SuppliersController.prototype, "update", null);
__decorate([
    Get(':id/catalog'),
    RequirePermissions(PermissionCode.supplierCatalogRead),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], SuppliersController.prototype, "findCatalog", null);
__decorate([
    Post(':id/catalog'),
    RequirePermissions(PermissionCode.supplierCatalogManage),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CatalogItemDto, Object]),
    __metadata("design:returntype", Promise)
], SuppliersController.prototype, "addCatalogItem", null);
__decorate([
    Patch(':id/catalog/:itemId'),
    RequirePermissions(PermissionCode.supplierCatalogManage),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Param('itemId', ParseUUIDPipe)),
    __param(2, Body()),
    __param(3, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, UpdateCatalogItemDto, Object]),
    __metadata("design:returntype", Promise)
], SuppliersController.prototype, "updateCatalogItem", null);
SuppliersController = __decorate([
    Controller('suppliers'),
    UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard),
    __metadata("design:paramtypes", [SuppliersService])
], SuppliersController);
export { SuppliersController };
//# sourceMappingURL=suppliers.controller.js.map