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
import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards, UnauthorizedException, } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CompanyAuthGuard, } from './company-auth.guard.js';
import { CompanyMembershipsService } from './company-memberships.service.js';
import { CreateCompanyMemberDto } from './dto/create-company-member.dto.js';
import { UpdateCompanyMembershipDto } from './dto/update-company-membership.dto.js';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';
let CompanyMembershipsController = class CompanyMembershipsController {
    members;
    config;
    constructor(members, config) {
        this.members = members;
        this.config = config;
    }
    list(request) {
        return this.members.list(this.requireContext(request));
    }
    create(input, request) {
        this.assertAllowedOrigin(request);
        return this.members.create(this.requireContext(request), input);
    }
    update(membershipId, input, request) {
        this.assertAllowedOrigin(request);
        return this.members.update(this.requireContext(request), membershipId, input);
    }
    requireContext(request) {
        if (!request.company) {
            throw new UnauthorizedException('Contexte entreprise absent.');
        }
        return request.company;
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
    Get(),
    RequirePermissions(PermissionCode.membersRead),
    __param(0, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], CompanyMembershipsController.prototype, "list", null);
__decorate([
    Post(),
    RequirePermissions(PermissionCode.membersCreate),
    __param(0, Body()),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateCompanyMemberDto, Object]),
    __metadata("design:returntype", void 0)
], CompanyMembershipsController.prototype, "create", null);
__decorate([
    Patch(':membershipId'),
    RequirePermissions(PermissionCode.membersUpdate),
    __param(0, Param('membershipId')),
    __param(1, Body()),
    __param(2, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateCompanyMembershipDto, Object]),
    __metadata("design:returntype", void 0)
], CompanyMembershipsController.prototype, "update", null);
CompanyMembershipsController = __decorate([
    Controller('companies/members'),
    UseGuards(CompanyAuthGuard, PermissionsGuard),
    __metadata("design:paramtypes", [CompanyMembershipsService,
        ConfigService])
], CompanyMembershipsController);
export { CompanyMembershipsController };
//# sourceMappingURL=company-memberships.controller.js.map