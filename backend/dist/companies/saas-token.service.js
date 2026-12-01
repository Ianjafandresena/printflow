var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHmac } from 'node:crypto';
let SaasTokenService = class SaasTokenService {
    config;
    jwt;
    issuer = 'printflow';
    constructor(config, jwt) {
        this.config = config;
        this.jwt = jwt;
    }
    signCompanySession(userId, sessionId) {
        return this.jwt.signAsync({ sub: userId, sid: sessionId }, {
            secret: this.secretFor('company-session-v1'),
            issuer: this.issuer,
            audience: 'printflow-company',
            expiresIn: '8h',
        });
    }
    verifyCompanySession(token) {
        return this.jwt.verifyAsync(token, {
            secret: this.secretFor('company-session-v1'),
            issuer: this.issuer,
            audience: 'printflow-company',
        });
    }
    signPlatformSession(userId, sessionId) {
        return this.jwt.signAsync({ sub: userId, sid: sessionId }, {
            secret: this.secretFor('platform-session-v1'),
            issuer: this.issuer,
            audience: 'printflow-platform',
            expiresIn: '8h',
        });
    }
    verifyPlatformSession(token) {
        return this.jwt.verifyAsync(token, {
            secret: this.secretFor('platform-session-v1'),
            issuer: this.issuer,
            audience: 'printflow-platform',
        });
    }
    secretFor(purpose) {
        return createHmac('sha256', this.config.getOrThrow('JWT_SECRET'))
            .update(`printflow:${purpose}`)
            .digest('hex');
    }
};
SaasTokenService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ConfigService,
        JwtService])
], SaasTokenService);
export { SaasTokenService };
//# sourceMappingURL=saas-token.service.js.map