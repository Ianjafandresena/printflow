import { CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service.js';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
export declare class JwtAuthGuard implements CanActivate {
    private readonly jwt;
    private readonly auth;
    private readonly config;
    private readonly reflector;
    constructor(jwt: JwtService, auth: AuthService, config: ConfigService, reflector: Reflector);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
