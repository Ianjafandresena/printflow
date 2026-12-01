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
import { CompanyOrLegacyAuthGuard } from '../companies/company-or-legacy-auth.guard.js';
import { CreatePrintingJobDto } from './dto/create-printing-job.dto.js';
import { CollectPrintingPaymentDto } from './dto/collect-printing-payment.dto.js';
import { UpdatePrintingJobDto } from './dto/update-printing-job.dto.js';
import { RefundPrintingJobDto } from './dto/refund-printing-job.dto.js';
import { PrintingService } from './printing.service.js';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';
let PrintingController = class PrintingController {
    printing;
    constructor(printing) {
        this.printing = printing;
    }
    findAll(request) {
        return this.printing.findAll(request.user, request.company);
    }
    create(input, request) {
        return this.printing.create(input, request.user, request.company);
    }
    collectPayment(id, input, request) {
        return this.printing.collectPayment(id, input, request.user, request.company);
    }
    refund(id, input, request) {
        return this.printing.refund(id, input, request.user, request.company);
    }
    updateStatus(id, input, request) {
        return this.printing.updateStatus(id, input, request.user, request.company);
    }
};
__decorate([
    Get(),
    RequirePermissions(PermissionCode.printingJobsRead),
    __param(0, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PrintingController.prototype, "findAll", null);
__decorate([
    Post(),
    RequirePermissions(PermissionCode.printingJobsCreate),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreatePrintingJobDto, Object]),
    __metadata("design:returntype", Promise)
], PrintingController.prototype, "create", null);
__decorate([
    Patch(':id/payment'),
    RequirePermissions(PermissionCode.printingPaymentCollect),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CollectPrintingPaymentDto, Object]),
    __metadata("design:returntype", Promise)
], PrintingController.prototype, "collectPayment", null);
__decorate([
    Post(':id/refund'),
    RequirePermissions(PermissionCode.printingRefund),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, RefundPrintingJobDto, Object]),
    __metadata("design:returntype", Promise)
], PrintingController.prototype, "refund", null);
__decorate([
    Patch(':id/status'),
    RequirePermissions(PermissionCode.printingStatusUpdate),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdatePrintingJobDto, Object]),
    __metadata("design:returntype", Promise)
], PrintingController.prototype, "updateStatus", null);
PrintingController = __decorate([
    Controller('printing-jobs'),
    UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard),
    __metadata("design:paramtypes", [PrintingService])
], PrintingController);
export { PrintingController };
//# sourceMappingURL=printing.controller.js.map