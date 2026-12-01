var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ForbiddenException, Injectable, } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { getLegacyPermissions } from './legacy-permissions.js';
import { REQUIRED_PERMISSIONS_KEY } from './require-permissions.decorator.js';
let PermissionsGuard = class PermissionsGuard {
    reflector;
    constructor(reflector) {
        this.reflector = reflector;
    }
    canActivate(context) {
        const required = this.reflector.getAllAndOverride(REQUIRED_PERMISSIONS_KEY, [context.getHandler(), context.getClass()]);
        if (!required?.length)
            return true;
        const request = context.switchToHttp().getRequest();
        let granted;
        if (request.platformAdmin) {
            granted = request.platformAdmin.permissions ?? [];
        }
        else if (request.company) {
            granted = request.company.permissions ?? [];
        }
        else if (request.user) {
            granted = getLegacyPermissions(request.user.role);
        }
        else {
            throw new ForbiddenException('Permissions non disponibles.');
        }
        if (!required.every((permission) => granted.includes(permission))) {
            throw new ForbiddenException('Permission insuffisante.');
        }
        return true;
    }
};
PermissionsGuard = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [Reflector])
], PermissionsGuard);
export { PermissionsGuard };
//# sourceMappingURL=permissions.guard.js.map