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
import { BadRequestException, Controller, Get, ParseUUIDPipe, Query, Req, UseGuards, } from '@nestjs/common';
import { CompanyOrLegacyAuthGuard } from '../companies/company-or-legacy-auth.guard.js';
import { DashboardService } from './dashboard.service.js';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';
let DashboardController = class DashboardController {
    dashboard;
    constructor(dashboard) {
        this.dashboard = dashboard;
    }
    getSummary(request, from, to, employeeId, operationType) {
        if (operationType && !['SALE', 'PRINTING'].includes(operationType)) {
            throw new BadRequestException('Le type d’opération est invalide.');
        }
        return this.dashboard.getSummary(request.user, from, to, employeeId, operationType, request.company);
    }
    getStatistics(request, from, to, employeeId, operationType) {
        return this.dashboard.getStatistics(request.user, from, to, employeeId, operationType, request.company);
    }
};
__decorate([
    Get('summary'),
    RequirePermissions(PermissionCode.dashboardSummaryRead),
    __param(0, Req()),
    __param(1, Query('from')),
    __param(2, Query('to')),
    __param(3, Query('employeeId', new ParseUUIDPipe({ optional: true }))),
    __param(4, Query('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", void 0)
], DashboardController.prototype, "getSummary", null);
__decorate([
    Get('statistics'),
    RequirePermissions(PermissionCode.dashboardStatisticsRead),
    __param(0, Req()),
    __param(1, Query('from')),
    __param(2, Query('to')),
    __param(3, Query('employeeId', new ParseUUIDPipe({ optional: true }))),
    __param(4, Query('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", void 0)
], DashboardController.prototype, "getStatistics", null);
DashboardController = __decorate([
    Controller('dashboard'),
    UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard),
    __metadata("design:paramtypes", [DashboardService])
], DashboardController);
export { DashboardController };
//# sourceMappingURL=dashboard.controller.js.map