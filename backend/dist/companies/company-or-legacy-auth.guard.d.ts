import { CanActivate, ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CompanyAuthGuard } from './company-auth.guard.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
export declare class CompanyOrLegacyAuthGuard implements CanActivate {
    private readonly config;
    private readonly companyAuth;
    private readonly legacyAuth;
    constructor(config: ConfigService, companyAuth: CompanyAuthGuard, legacyAuth: JwtAuthGuard);
    canActivate(context: ExecutionContext): Promise<boolean> | boolean;
}
