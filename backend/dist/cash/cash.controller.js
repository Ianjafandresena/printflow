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
import { Body, Controller, ForbiddenException, Get, Post, Query, Req, UseGuards, } from '@nestjs/common';
import { CompanyOrLegacyAuthGuard } from '../companies/company-or-legacy-auth.guard.js';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { CashService } from './cash.service.js';
import { CloseCashSessionDto } from './dto/close-cash-session.dto.js';
import { CreateCashMovementDto } from './dto/create-cash-movement.dto.js';
import { OpenCashSessionDto } from './dto/open-cash-session.dto.js';
let CashController = class CashController {
    cash;
    constructor(cash) {
        this.cash = cash;
    }
    current(request) {
        return this.cash.current(request.company);
    }
    open(input, request) {
        return this.cash.open(input, request.user, request.company);
    }
    close(input, request) {
        return this.cash.close(input, request.user, request.company);
    }
    movements(request) {
        return this.cash.findMovementHistory(request.company?.companyId);
    }
    sessions(request) {
        return this.cash.findRecentSessions(request.company?.companyId);
    }
    createMovement(input, request) {
        return this.cash.createManualMovement(input, request.user, request.company);
    }
    report(from, to, request) {
        if (request?.company) {
            throw new ForbiddenException('Le rapport global de caisse n’est pas encore isolé par entreprise.');
        }
        return this.cash.report(from, to);
    }
};
__decorate([
    Get('current'),
    RequirePermissions(PermissionCode.cashCurrentRead),
    __param(0, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], CashController.prototype, "current", null);
__decorate([
    Post('open'),
    RequirePermissions(PermissionCode.cashSessionOpen),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [OpenCashSessionDto, Object]),
    __metadata("design:returntype", void 0)
], CashController.prototype, "open", null);
__decorate([
    Post('close'),
    RequirePermissions(PermissionCode.cashSessionClose),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CloseCashSessionDto, Object]),
    __metadata("design:returntype", void 0)
], CashController.prototype, "close", null);
__decorate([
    Get('movements'),
    RequirePermissions(PermissionCode.cashMovementsRead),
    __param(0, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], CashController.prototype, "movements", null);
__decorate([
    Get('sessions'),
    RequirePermissions(PermissionCode.cashSessionsRead),
    __param(0, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], CashController.prototype, "sessions", null);
__decorate([
    Post('movements'),
    RequirePermissions(PermissionCode.cashMovementsCreate),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateCashMovementDto, Object]),
    __metadata("design:returntype", void 0)
], CashController.prototype, "createMovement", null);
__decorate([
    Get('report'),
    RequirePermissions(PermissionCode.cashReportRead),
    __param(0, Query('from')),
    __param(1, Query('to')),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], CashController.prototype, "report", null);
CashController = __decorate([
    Controller('cash'),
    UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard),
    __metadata("design:paramtypes", [CashService])
], CashController);
export { CashController };
//# sourceMappingURL=cash.controller.js.map