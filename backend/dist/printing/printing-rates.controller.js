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
import { hasPermission } from '../rbac/legacy-permissions.js';
import { CreatePrintingRateDto } from './dto/create-printing-rate.dto.js';
import { UpdatePrintingRateDto } from './dto/update-printing-rate.dto.js';
import { PrintingRatesService } from './printing-rates.service.js';
let PrintingRatesController = class PrintingRatesController {
    rates;
    constructor(rates) {
        this.rates = rates;
    }
    findAll(includeInactive, request) {
        return this.rates.findAll(hasPermission(request.user.role, request.company, PermissionCode.printingRatesReadInactive) && includeInactive === 'true', request.company);
    }
    create(input, request) {
        return this.rates.create(input, request.company);
    }
    update(id, input, request) {
        return this.rates.update(id, input, request.company);
    }
};
__decorate([
    Get(),
    RequirePermissions(PermissionCode.printingRatesRead),
    __param(0, Query('includeInactive')),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PrintingRatesController.prototype, "findAll", null);
__decorate([
    Post(),
    RequirePermissions(PermissionCode.printingRatesManage),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreatePrintingRateDto, Object]),
    __metadata("design:returntype", Promise)
], PrintingRatesController.prototype, "create", null);
__decorate([
    Patch(':id'),
    RequirePermissions(PermissionCode.printingRatesManage),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdatePrintingRateDto, Object]),
    __metadata("design:returntype", Promise)
], PrintingRatesController.prototype, "update", null);
PrintingRatesController = __decorate([
    Controller('printing-rates'),
    UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard),
    __metadata("design:paramtypes", [PrintingRatesService])
], PrintingRatesController);
export { PrintingRatesController };
//# sourceMappingURL=printing-rates.controller.js.map