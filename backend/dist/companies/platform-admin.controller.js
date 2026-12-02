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
import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, Req, Res, UnauthorizedException, UseGuards, } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RateLimit } from '../common/guards/rate-limit.decorator.js';
import { PlatformAdminService } from './platform-admin.service.js';
import { PlatformAdminGuard, } from './platform-admin.guard.js';
import { PlatformLoginDto } from './dto/platform-login.dto.js';
import { UpdateCompanyQuotaDto } from './dto/update-company-quota.dto.js';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';
const PLATFORM_COOKIE = 'platform_token';
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
let PlatformAdminController = class PlatformAdminController {
    platform;
    config;
    constructor(platform, config) {
        this.platform = platform;
        this.config = config;
    }
    async login(input, request, response) {
        this.assertAllowedOrigin(request);
        const session = await this.platform.login(input);
        response.cookie(PLATFORM_COOKIE, session.accessToken, {
            ...this.cookieOptions(),
            maxAge: SESSION_DURATION_MS,
        });
        return { user: session.user };
    }
    getCurrent(request) {
        if (!request.platformAdmin) {
            throw new UnauthorizedException('Session plateforme requise.');
        }
        return { platformAdminAccountId: request.platformAdmin.platformAdminAccountId };
    }
    async logout(request, response) {
        this.assertAllowedOrigin(request);
        if (!request.platformAdmin) {
            throw new UnauthorizedException('Session plateforme requise.');
        }
        await this.platform.logout(request.platformAdmin.sessionId);
        response.clearCookie(PLATFORM_COOKIE, this.cookieOptions());
        return { success: true };
    }
    listCompanies() {
        return this.platform.listCompanies();
    }
    updateCompanyQuota(companyId, input, request) {
        this.assertAllowedOrigin(request);
        return this.platform.updateCompanyQuota(companyId, input);
    }
    assertAllowedOrigin(request) {
        const origin = request.headers.origin;
        const allowedOrigins = new Set(this.config
            .getOrThrow('FRONTEND_ORIGIN')
            .split(',')
            .map((value) => value.trim())
            .filter(Boolean));
        if (!origin || !allowedOrigins.has(origin)) {
            throw new UnauthorizedException('Origine non autorisée.');
        }
    }
    cookieOptions() {
        return {
            httpOnly: true,
            secure: this.config.get('NODE_ENV') === 'production',
            sameSite: 'lax',
            path: '/',
        };
    }
};
__decorate([
    Post('auth/login'),
    HttpCode(HttpStatus.OK),
    RateLimit({ limit: 5, ttl: 60_000 }),
    __param(0, Body()),
    __param(1, Req()),
    __param(2, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [PlatformLoginDto, Object, Object]),
    __metadata("design:returntype", Promise)
], PlatformAdminController.prototype, "login", null);
__decorate([
    Get('auth/me'),
    UseGuards(PlatformAdminGuard),
    __param(0, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PlatformAdminController.prototype, "getCurrent", null);
__decorate([
    Post('auth/logout'),
    HttpCode(HttpStatus.OK),
    UseGuards(PlatformAdminGuard),
    __param(0, Req()),
    __param(1, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PlatformAdminController.prototype, "logout", null);
__decorate([
    Get('companies'),
    UseGuards(PlatformAdminGuard, PermissionsGuard),
    RequirePermissions(PermissionCode.platformCompaniesRead),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PlatformAdminController.prototype, "listCompanies", null);
__decorate([
    Patch('companies/:companyId/quota'),
    UseGuards(PlatformAdminGuard, PermissionsGuard),
    RequirePermissions(PermissionCode.platformQuotaUpdate),
    __param(0, Param('companyId')),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateCompanyQuotaDto, Object]),
    __metadata("design:returntype", void 0)
], PlatformAdminController.prototype, "updateCompanyQuota", null);
PlatformAdminController = __decorate([
    Controller('platform'),
    __metadata("design:paramtypes", [PlatformAdminService,
        ConfigService])
], PlatformAdminController);
export { PlatformAdminController };
//# sourceMappingURL=platform-admin.controller.js.map