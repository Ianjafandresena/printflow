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
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Patch, Post, Req, Res, UnauthorizedException, UseGuards, } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CompanyAuthGuard } from './company-auth.guard.js';
import { CompaniesService } from './companies.service.js';
import { CreateCompanyDto } from './dto/create-company.dto.js';
import { SelectCompanyDto } from './dto/select-company.dto.js';
import { SaasCompanyContextGuard } from './saas-company-context.guard.js';
import { GlobalIdentityRoute } from '../common/decorators/global-identity-route.decorator.js';
import { UpdateCompanyLogoDto } from './dto/update-company-logo.dto.js';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';
const COMPANY_COOKIE = 'company_token';
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
let CompaniesController = class CompaniesController {
    companies;
    config;
    constructor(companies, config) {
        this.companies = companies;
        this.config = config;
    }
    createCompany(input, request) {
        this.assertAllowedOrigin(request);
        return this.companies.createCompany(request.user.id, input.name);
    }
    listMemberships(request) {
        return this.companies
            .listMemberships(request.user.id)
            .then((memberships) => ({ memberships }));
    }
    async selectCompany(input, request, response) {
        this.assertAllowedOrigin(request);
        const session = await this.companies.selectCompany(request.user.id, input.membershipId);
        response.cookie(COMPANY_COOKIE, session.accessToken, {
            httpOnly: true,
            secure: this.config.get('NODE_ENV') === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: SESSION_DURATION_MS,
        });
        return {
            company: session.company,
            membership: session.membership,
            expiresAt: session.expiresAt,
        };
    }
    getCurrentCompany(request) {
        if (!request.company) {
            throw new UnauthorizedException('Contexte entreprise absent.');
        }
        return this.companies.getCurrentCompany(request.company);
    }
    updateCurrentCompanyLogo(input, request) {
        this.assertAllowedOrigin(request);
        if (!request.company) {
            throw new UnauthorizedException('Contexte entreprise absent.');
        }
        return this.companies.updateCompanyLogo(request.company, input);
    }
    removeCurrentCompanyLogo(request) {
        this.assertAllowedOrigin(request);
        if (!request.company) {
            throw new UnauthorizedException('Contexte entreprise absent.');
        }
        return this.companies.removeCompanyLogo(request.company);
    }
    async logoutCompany(request, response) {
        this.assertAllowedOrigin(request);
        const context = request.company;
        if (!context)
            throw new UnauthorizedException('Contexte entreprise absent.');
        await this.companies.revokeCompanySession(context.sessionId);
        response.clearCookie(COMPANY_COOKIE, {
            httpOnly: true,
            secure: this.config.get('NODE_ENV') === 'production',
            sameSite: 'lax',
            path: '/',
        });
        return { success: true };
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
};
__decorate([
    Post(),
    GlobalIdentityRoute(),
    UseGuards(JwtAuthGuard, SaasCompanyContextGuard),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateCompanyDto, Object]),
    __metadata("design:returntype", void 0)
], CompaniesController.prototype, "createCompany", null);
__decorate([
    Get('mine'),
    GlobalIdentityRoute(),
    UseGuards(JwtAuthGuard),
    __param(0, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CompaniesController.prototype, "listMemberships", null);
__decorate([
    Post('select'),
    GlobalIdentityRoute(),
    UseGuards(JwtAuthGuard),
    __param(0, Body()),
    __param(1, Req()),
    __param(2, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [SelectCompanyDto, Object, Object]),
    __metadata("design:returntype", Promise)
], CompaniesController.prototype, "selectCompany", null);
__decorate([
    Get('current'),
    UseGuards(CompanyAuthGuard),
    __param(0, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], CompaniesController.prototype, "getCurrentCompany", null);
__decorate([
    Patch('current/logo'),
    UseGuards(CompanyAuthGuard, PermissionsGuard),
    RequirePermissions(PermissionCode.companyLogoManage),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [UpdateCompanyLogoDto, Object]),
    __metadata("design:returntype", Promise)
], CompaniesController.prototype, "updateCurrentCompanyLogo", null);
__decorate([
    Delete('current/logo'),
    UseGuards(CompanyAuthGuard, PermissionsGuard),
    RequirePermissions(PermissionCode.companyLogoManage),
    __param(0, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CompaniesController.prototype, "removeCurrentCompanyLogo", null);
__decorate([
    Post('logout'),
    HttpCode(HttpStatus.OK),
    UseGuards(CompanyAuthGuard),
    __param(0, Req()),
    __param(1, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CompaniesController.prototype, "logoutCompany", null);
CompaniesController = __decorate([
    Controller('companies'),
    __metadata("design:paramtypes", [CompaniesService,
        ConfigService])
], CompaniesController);
export { CompaniesController };
//# sourceMappingURL=companies.controller.js.map