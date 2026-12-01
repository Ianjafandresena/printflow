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
import { Body, Controller, Delete, Get, Patch, UseGuards, } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { UserRole } from '../users/user-role.enum.js';
import { UpdateStoreSettingsDto } from './dto/update-store-settings.dto.js';
import { StoreSettingsService } from './store-settings.service.js';
let StoreSettingsController = class StoreSettingsController {
    settings;
    constructor(settings) {
        this.settings = settings;
    }
    getLogo() {
        return this.settings.getLogo();
    }
    updateLogo(input) {
        return this.settings.updateLogo(input);
    }
    removeLogo() {
        return this.settings.removeLogo();
    }
};
__decorate([
    Get('logo'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], StoreSettingsController.prototype, "getLogo", null);
__decorate([
    Patch('logo'),
    UseGuards(JwtAuthGuard, RolesGuard),
    Roles(UserRole.ADMIN),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [UpdateStoreSettingsDto]),
    __metadata("design:returntype", Promise)
], StoreSettingsController.prototype, "updateLogo", null);
__decorate([
    Delete('logo'),
    UseGuards(JwtAuthGuard, RolesGuard),
    Roles(UserRole.ADMIN),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], StoreSettingsController.prototype, "removeLogo", null);
StoreSettingsController = __decorate([
    Controller('store-settings'),
    __metadata("design:paramtypes", [StoreSettingsService])
], StoreSettingsController);
export { StoreSettingsController };
//# sourceMappingURL=store-settings.controller.js.map