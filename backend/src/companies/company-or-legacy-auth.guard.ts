import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { CompanyAuthGuard } from './company-auth.guard.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@Injectable()
export class CompanyOrLegacyAuthGuard implements CanActivate {
  constructor(
    private readonly config: ConfigService,
    private readonly companyAuth: CompanyAuthGuard,
    private readonly legacyAuth: JwtAuthGuard,
  ) {}

  canActivate(context: ExecutionContext): Promise<boolean> | boolean {
    if (this.config.get('SAAS_COMPANY_CONTEXT_ENABLED') === 'true') {
      return this.companyAuth.canActivate(context);
    }
    const request = context.switchToHttp().getRequest<Request>();
    if (request.cookies?.company_token) {
      return this.companyAuth.canActivate(context);
    }
    return this.legacyAuth.canActivate(context);
  }
}
