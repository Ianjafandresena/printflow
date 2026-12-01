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
import { CreateStockCountDto, CreateStockEntryDto, CreateStockExitDto, CreateStockLocationDto, CreateStockTransferDto, ReverseStockExitDto, UpdateStockCountDto, } from './dto/stock-operation.dto.js';
import { StockService } from './stock.service.js';
let StockController = class StockController {
    stock;
    constructor(stock) {
        this.stock = stock;
    }
    locations(request) {
        return this.stock.findLocations(request.user, request.company);
    }
    createLocation(input, request) {
        return this.stock.createLocation(input, request.user, request.company);
    }
    dashboard(query, request) {
        return this.stock.getDashboard(query, request.user, request.company);
    }
    state(query, request) {
        return this.stock.getState(query, request.user, request.company);
    }
    alerts(query, request) {
        return this.stock.getAlerts(query, request.user, request.company);
    }
    movements(query, request) {
        return this.stock.getMovements(query, request.user, request.company);
    }
    movementUsers(request) {
        return this.stock.getMovementUsers(request.user, request.company);
    }
    movement(id, request) {
        return this.stock.getMovement(id, request.user, request.company);
    }
    productStock(productId, request) {
        return this.stock.getProductStock(productId, request.user, request.company);
    }
    entry(input, request) {
        return this.stock.createEntry(input, request.user, request.company);
    }
    exit(input, request) {
        return this.stock.createExit(input, request.user, request.company);
    }
    exitDrafts(query, request) {
        return this.stock.getExitDrafts(query, request.user, request.company);
    }
    updateExitDraft(id, input, request) {
        return this.stock.updateExitDraft(id, input, request.user, request.company);
    }
    validateExit(id, request) {
        return this.stock.validateExit(id, request.user, request.company);
    }
    cancelExit(id, request) {
        return this.stock.cancelExit(id, request.user, request.company);
    }
    reverseExit(id, input, request) {
        return this.stock.reverseExit(id, input, request.user, request.company);
    }
    supplierReturnSources(supplierId, request) {
        return this.stock.getSupplierReturnSources(supplierId, request.user, request.company);
    }
    transfers(query, request) {
        return this.stock.getTransfers(query, request.user, request.company);
    }
    transfer(input, request) {
        return this.stock.createTransfer(input, request.user, request.company);
    }
    transferDetails(id, request) {
        return this.stock.getTransfersPage(id, request.user, request.company);
    }
    counts(query, request) {
        return this.stock.getCounts(query, request.user, request.company);
    }
    createCount(input, request) {
        return this.stock.createCount(input, request.user, request.company);
    }
    count(id, request) {
        return this.stock.getCount(id, request.user, request.company);
    }
    updateCount(id, input, request) {
        return this.stock.updateCount(id, input.items, request.user, request.company);
    }
    validateCount(id, request) {
        return this.stock.validateCount(id, request.user, request.company);
    }
    cancelCount(id, request) {
        return this.stock.cancelCount(id, request.user, request.company);
    }
};
__decorate([
    Get('locations'),
    RequirePermissions(PermissionCode.stockStateRead),
    __param(0, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "locations", null);
__decorate([
    Post('locations'),
    RequirePermissions(PermissionCode.stockLocationsManage),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateStockLocationDto, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "createLocation", null);
__decorate([
    Get('dashboard'),
    RequirePermissions(PermissionCode.stockDashboardRead),
    __param(0, Query()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "dashboard", null);
__decorate([
    Get('state'),
    RequirePermissions(PermissionCode.stockStateRead),
    __param(0, Query()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "state", null);
__decorate([
    Get('alerts'),
    RequirePermissions(PermissionCode.stockAlertsRead),
    __param(0, Query()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "alerts", null);
__decorate([
    Get('movements'),
    RequirePermissions(PermissionCode.stockMovementsRead),
    __param(0, Query()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "movements", null);
__decorate([
    Get('movement-users'),
    RequirePermissions(PermissionCode.stockMovementsRead),
    __param(0, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "movementUsers", null);
__decorate([
    Get('movements/:id'),
    RequirePermissions(PermissionCode.stockMovementsRead),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "movement", null);
__decorate([
    Get('products/:productId'),
    RequirePermissions(PermissionCode.stockStateRead),
    __param(0, Param('productId', ParseUUIDPipe)),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "productStock", null);
__decorate([
    Post('entries'),
    RequirePermissions(PermissionCode.stockEntriesCreate),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateStockEntryDto, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "entry", null);
__decorate([
    Post('exits'),
    RequirePermissions(PermissionCode.stockExitsCreate),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateStockExitDto, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "exit", null);
__decorate([
    Get('exits'),
    RequirePermissions(PermissionCode.stockExitsCreate),
    __param(0, Query()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "exitDrafts", null);
__decorate([
    Patch('exits/:id'),
    RequirePermissions(PermissionCode.stockExitsCreate),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateStockExitDto, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "updateExitDraft", null);
__decorate([
    Post('exits/:id/validate'),
    RequirePermissions(PermissionCode.stockExitsCreate),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "validateExit", null);
__decorate([
    Post('exits/:id/cancel'),
    RequirePermissions(PermissionCode.stockExitsCreate),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "cancelExit", null);
__decorate([
    Post('exits/:id/reverse'),
    RequirePermissions(PermissionCode.stockExitsCreate),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, ReverseStockExitDto, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "reverseExit", null);
__decorate([
    Get('supplier-return-sources'),
    RequirePermissions(PermissionCode.stockExitsCreate),
    __param(0, Query('supplierId', ParseUUIDPipe)),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "supplierReturnSources", null);
__decorate([
    Get('transfers'),
    RequirePermissions(PermissionCode.stockTransfersManage),
    __param(0, Query()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "transfers", null);
__decorate([
    Post('transfers'),
    RequirePermissions(PermissionCode.stockTransfersManage),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateStockTransferDto, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "transfer", null);
__decorate([
    Get('transfers/:id'),
    RequirePermissions(PermissionCode.stockTransfersManage),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "transferDetails", null);
__decorate([
    Get('counts'),
    RequirePermissions(PermissionCode.stockInventoriesManage),
    __param(0, Query()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "counts", null);
__decorate([
    Post('counts'),
    RequirePermissions(PermissionCode.stockInventoriesManage),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateStockCountDto, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "createCount", null);
__decorate([
    Get('counts/:id'),
    RequirePermissions(PermissionCode.stockInventoriesManage),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "count", null);
__decorate([
    Patch('counts/:id/items'),
    RequirePermissions(PermissionCode.stockInventoriesManage),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateStockCountDto, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "updateCount", null);
__decorate([
    Post('counts/:id/validate'),
    RequirePermissions(PermissionCode.stockInventoriesManage),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "validateCount", null);
__decorate([
    Post('counts/:id/cancel'),
    RequirePermissions(PermissionCode.stockInventoriesManage),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "cancelCount", null);
StockController = __decorate([
    Controller('stock'),
    UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard),
    __metadata("design:paramtypes", [StockService])
], StockController);
export { StockController };
//# sourceMappingURL=stock.controller.js.map