var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, UnauthorizedException, } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service.js';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { GLOBAL_IDENTITY_ROUTE_KEY } from '../common/decorators/global-identity-route.decorator.js';
let JwtAuthGuard = class JwtAuthGuard {
    jwt;
    auth;
    config;
    reflector;
    constructor(jwt, auth, config, reflector) {
        this.jwt = jwt;
        this.auth = auth;
        this.config = config;
        this.reflector = reflector;
    }
    async canActivate(context) {
        const globalIdentityRoute = this.reflector.getAllAndOverride(GLOBAL_IDENTITY_ROUTE_KEY, [context.getHandler(), context.getClass()]);
        if (this.config.get('SAAS_COMPANY_CONTEXT_ENABLED') === 'true' &&
            !globalIdentityRoute) {
            throw new UnauthorizedException('Sélectionnez une entreprise.');
        }
        const request = context.switchToHttp().getRequest();
        const token = request.cookies?.auth_token;
        if (!token) {
            throw new UnauthorizedException('Connexion requise.');
        }
        let payload;
        try {
            payload = await this.jwt.verifyAsync(token);
        }
        catch {
            throw new UnauthorizedException('Session invalide ou expirée.');
        }
        if (!payload.sub) {
            throw new UnauthorizedException('Session invalide.');
        }
        const user = await this.auth.getProfile(payload.sub, payload.ver ?? 0);
        if (!globalIdentityRoute && user.requiresCompanyContext) {
            throw new UnauthorizedException('Sélectionnez une entreprise.');
        }
        request.user = {
            ...user,
        };
        return true;
    }
};
JwtAuthGuard = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [JwtService,
        AuthService,
        ConfigService,
        Reflector])
], JwtAuthGuard);
export { JwtAuthGuard };
//# sourceMappingURL=jwt-auth.guard.js.map