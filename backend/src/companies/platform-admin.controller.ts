import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { RateLimit } from '../common/guards/rate-limit.decorator.js';
import { PlatformAdminService } from './platform-admin.service.js';
import {
  PlatformAdminGuard,
  PlatformAdminRequestContext,
} from './platform-admin.guard.js';
import { PlatformLoginDto } from './dto/platform-login.dto.js';
import { UpdateCompanyQuotaDto } from './dto/update-company-quota.dto.js';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';

const PLATFORM_COOKIE = 'platform_token';
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

interface PlatformRequest extends Request {
  platformAdmin?: PlatformAdminRequestContext;
}

@Controller('platform')
export class PlatformAdminController {
  constructor(
    private readonly platform: PlatformAdminService,
    private readonly config: ConfigService,
  ) {}

  @Post('auth/login')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ limit: 5, ttl: 60_000 })
  async login(
    @Body() input: PlatformLoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ user: { id: string; email: string; firstName: string; lastName: string } }> {
    this.assertAllowedOrigin(request);
    const session = await this.platform.login(input);
    response.cookie(PLATFORM_COOKIE, session.accessToken, {
      ...this.cookieOptions(),
      maxAge: SESSION_DURATION_MS,
    });
    return { user: session.user };
  }

  @Get('auth/me')
  @UseGuards(PlatformAdminGuard)
  getCurrent(@Req() request: PlatformRequest) {
    if (!request.platformAdmin) {
      throw new UnauthorizedException('Session plateforme requise.');
    }
    return { platformAdminAccountId: request.platformAdmin.platformAdminAccountId };
  }

  @Post('auth/logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(PlatformAdminGuard)
  async logout(
    @Req() request: PlatformRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ success: true }> {
    this.assertAllowedOrigin(request);
    if (!request.platformAdmin) {
      throw new UnauthorizedException('Session plateforme requise.');
    }
    await this.platform.logout(request.platformAdmin.sessionId);
    response.clearCookie(PLATFORM_COOKIE, this.cookieOptions());
    return { success: true };
  }

  @Get('companies')
  @UseGuards(PlatformAdminGuard, PermissionsGuard)
  @RequirePermissions(PermissionCode.platformCompaniesRead)
  listCompanies() {
    return this.platform.listCompanies();
  }

  @Patch('companies/:companyId/quota')
  @UseGuards(PlatformAdminGuard, PermissionsGuard)
  @RequirePermissions(PermissionCode.platformQuotaUpdate)
  updateCompanyQuota(
    @Param('companyId') companyId: string,
    @Body() input: UpdateCompanyQuotaDto,
    @Req() request: Request,
  ) {
    this.assertAllowedOrigin(request);
    return this.platform.updateCompanyQuota(companyId, input);
  }

  private assertAllowedOrigin(request: Request): void {
    const origin = request.headers.origin;
    const allowedOrigins = new Set(
      this.config
        .getOrThrow<string>('FRONTEND_ORIGIN')
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean),
    );
    if (!origin || !allowedOrigins.has(origin)) {
      throw new UnauthorizedException('Origine non autorisée.');
    }
  }

  private cookieOptions(): {
    httpOnly: true;
    secure: boolean;
    sameSite: 'lax';
    path: '/';
  } {
    return {
      httpOnly: true,
      secure: this.config.get('NODE_ENV') === 'production',
      sameSite: 'lax',
      path: '/',
    };
  }
}
