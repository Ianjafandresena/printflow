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
import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards, } from '@nestjs/common';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { CompanyOrLegacyAuthGuard } from '../companies/company-or-legacy-auth.guard.js';
import { CreateSaleDto } from './dto/create-sale.dto.js';
import { CollectSalePaymentDto } from './dto/collect-sale-payment.dto.js';
import { RefundSaleDto } from './dto/refund-sale.dto.js';
import { SalesService } from './sales.service.js';
let SalesController = class SalesController {
    sales;
    constructor(sales) {
        this.sales = sales;
    }
    findAll(request) {
        return this.sales.findAll(request.user, request.company);
    }
    findOne(id, request) {
        return this.sales.findOne(id, request.user, request.company);
    }
    create(input, request) {
        return this.sales.create(input, request.user, request.company);
    }
    collectPayment(id, input, request) {
        return this.sales.collectPayment(id, input, request.user, request.company);
    }
    refund(id, input, request) {
        return this.sales.refund(id, input, request.user, request.company);
    }
};
__decorate([
    Get(),
    RequirePermissions(PermissionCode.salesRead),
    __param(0, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SalesController.prototype, "findAll", null);
__decorate([
    Get(':id'),
    RequirePermissions(PermissionCode.salesRead),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], SalesController.prototype, "findOne", null);
__decorate([
    Post(),
    RequirePermissions(PermissionCode.salesCreate),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateSaleDto, Object]),
    __metadata("design:returntype", Promise)
], SalesController.prototype, "create", null);
__decorate([
    Patch(':id/payment'),
    RequirePermissions(PermissionCode.salesPaymentCollect),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CollectSalePaymentDto, Object]),
    __metadata("design:returntype", Promise)
], SalesController.prototype, "collectPayment", null);
__decorate([
    Post(':id/refund'),
    RequirePermissions(PermissionCode.salesRefund),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, RefundSaleDto, Object]),
    __metadata("design:returntype", Promise)
], SalesController.prototype, "refund", null);
SalesController = __decorate([
    Controller('sales'),
    UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard),
    __metadata("design:paramtypes", [SalesService])
], SalesController);
export { SalesController };
//# sourceMappingURL=sales.controller.js.map