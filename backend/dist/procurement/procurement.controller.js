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
import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards, } from '@nestjs/common';
import { CompanyOrLegacyAuthGuard } from '../companies/company-or-legacy-auth.guard.js';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto.js';
import { CreatePurchaseOrderBatchDto } from './dto/create-purchase-order-batch.dto.js';
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto.js';
import { UpdatePurchaseOrderDetailsDto } from './dto/update-purchase-order-details.dto.js';
import { CreatePurchaseReceiptDto, UpdatePurchaseReceiptDto, } from './dto/create-purchase-receipt.dto.js';
import { CreateSupplierInvoiceDto, UpdateSupplierInvoiceDto, } from './dto/create-supplier-invoice.dto.js';
import { CreateSupplierPaymentDto } from './dto/create-supplier-payment.dto.js';
import { ProcurementService } from './procurement.service.js';
let ProcurementController = class ProcurementController {
    procurement;
    constructor(procurement) {
        this.procurement = procurement;
    }
    findAll(request) {
        return this.procurement.findAll(request.company);
    }
    create(input, request) {
        return this.procurement.create(input, request.user, request.company);
    }
    createBatch(input, request) {
        return this.procurement.createBatch(input, request.user, request.company);
    }
    updateDraft(id, input, request) {
        return this.procurement.updateDraft(id, input, request.user, request.company);
    }
    deleteDraft(id, request) {
        return this.procurement.deleteDraft(id, request.company);
    }
    updateStatus(id, input, request) {
        return this.procurement.updateStatus(id, input, request.user, request.company);
    }
    createReceipt(id, input, request) {
        return this.procurement.createReceipt(id, input, request.user, request.company);
    }
    updateReceiptStatus(id, receiptId, input, request) {
        return this.procurement.updateReceiptStatus(id, receiptId, input.status, request.user, request.company);
    }
    createInvoice(id, input, request) {
        return this.procurement.createInvoice(id, input, request.user, request.company);
    }
    updateInvoiceStatus(invoiceId, input, request) {
        return this.procurement.updateInvoiceStatus(invoiceId, input, request.company);
    }
    createPayment(invoiceId, input, request) {
        return this.procurement.createPayment(invoiceId, input, request.user, request.company);
    }
};
__decorate([
    Get(),
    RequirePermissions(PermissionCode.procurementOrdersRead),
    __param(0, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProcurementController.prototype, "findAll", null);
__decorate([
    Post(),
    RequirePermissions(PermissionCode.procurementOrdersCreate),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreatePurchaseOrderDto, Object]),
    __metadata("design:returntype", Promise)
], ProcurementController.prototype, "create", null);
__decorate([
    Post('batch'),
    RequirePermissions(PermissionCode.procurementOrdersCreate),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreatePurchaseOrderBatchDto, Object]),
    __metadata("design:returntype", Promise)
], ProcurementController.prototype, "createBatch", null);
__decorate([
    Patch(':id'),
    RequirePermissions(PermissionCode.procurementOrdersUpdate),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdatePurchaseOrderDetailsDto, Object]),
    __metadata("design:returntype", Promise)
], ProcurementController.prototype, "updateDraft", null);
__decorate([
    Delete(':id'),
    HttpCode(204),
    RequirePermissions(PermissionCode.procurementOrdersDelete),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ProcurementController.prototype, "deleteDraft", null);
__decorate([
    Patch(':id/status'),
    RequirePermissions(PermissionCode.procurementOrdersChangeStatus),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdatePurchaseOrderDto, Object]),
    __metadata("design:returntype", Promise)
], ProcurementController.prototype, "updateStatus", null);
__decorate([
    Post(':id/receipts'),
    RequirePermissions(PermissionCode.procurementReceiptsCreate),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreatePurchaseReceiptDto, Object]),
    __metadata("design:returntype", Promise)
], ProcurementController.prototype, "createReceipt", null);
__decorate([
    Patch(':id/receipts/:receiptId/status'),
    RequirePermissions(PermissionCode.procurementReceiptsChangeStatus),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Param('receiptId', ParseUUIDPipe)),
    __param(2, Body()),
    __param(3, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, UpdatePurchaseReceiptDto, Object]),
    __metadata("design:returntype", Promise)
], ProcurementController.prototype, "updateReceiptStatus", null);
__decorate([
    Post(':id/invoices'),
    RequirePermissions(PermissionCode.procurementInvoicesCreate),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateSupplierInvoiceDto, Object]),
    __metadata("design:returntype", Promise)
], ProcurementController.prototype, "createInvoice", null);
__decorate([
    Patch('invoices/:invoiceId/status'),
    RequirePermissions(PermissionCode.procurementInvoicesChangeStatus),
    __param(0, Param('invoiceId', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateSupplierInvoiceDto, Object]),
    __metadata("design:returntype", Promise)
], ProcurementController.prototype, "updateInvoiceStatus", null);
__decorate([
    Post('invoices/:invoiceId/payments'),
    RequirePermissions(PermissionCode.procurementPaymentsCreate),
    __param(0, Param('invoiceId', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateSupplierPaymentDto, Object]),
    __metadata("design:returntype", Promise)
], ProcurementController.prototype, "createPayment", null);
ProcurementController = __decorate([
    Controller('purchase-orders'),
    UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard),
    __metadata("design:paramtypes", [ProcurementService])
], ProcurementController);
export { ProcurementController };
//# sourceMappingURL=procurement.controller.js.map