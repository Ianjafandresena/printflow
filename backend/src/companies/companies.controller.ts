import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CompanyAuthGuard, CompanyRequestContext } from './company-auth.guard.js';
import { CompaniesService } from './companies.service.js';
import { CreateCompanyDto } from './dto/create-company.dto.js';
import { SelectCompanyDto } from './dto/select-company.dto.js';
import { SaasCompanyContextGuard } from './saas-company-context.guard.js';
import { GlobalIdentityRoute } from '../common/decorators/global-identity-route.decorator.js';
import { UpdateCompanyLogoDto } from './dto/update-company-logo.dto.js';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';

interface RequestWithCompany extends Request {
  company?: CompanyRequestContext;
}

const COMPANY_COOKIE = 'company_token';
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

@Controller('companies')
export class CompaniesController {
  constructor(
    private readonly companies: CompaniesService,
    private readonly config: ConfigService,
  ) {}

  @Post()
  @GlobalIdentityRoute()
  @UseGuards(JwtAuthGuard, SaasCompanyContextGuard)
  createCompany(
    @Body() input: CreateCompanyDto,
    @Req() request: AuthenticatedRequest,
  ): ReturnType<CompaniesService['createCompany']> {
    this.assertAllowedOrigin(request);
    return this.companies.createCompany(request.user.id, input.name);
  }

  @Get('mine')
  @GlobalIdentityRoute()
  @UseGuards(JwtAuthGuard)
  listMemberships(
    @Req() request: AuthenticatedRequest,
  ): Promise<{
    memberships: Awaited<ReturnType<CompaniesService['listMemberships']>>;
  }> {
    return this.companies
      .listMemberships(request.user.id)
      .then((memberships) => ({ memberships }));
  }

  @Post('select')
  @GlobalIdentityRoute()
  @UseGuards(JwtAuthGuard)
  async selectCompany(
    @Body() input: SelectCompanyDto,
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{
    company: IssuedCompanyResponse['company'];
    membership: IssuedCompanyResponse['membership'];
    expiresAt: Date;
  }> {
    this.assertAllowedOrigin(request);
    const session = await this.companies.selectCompany(
      request.user.id,
      input.membershipId,
    );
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

  @Get('current')
  @UseGuards(CompanyAuthGuard)
  getCurrentCompany(
    @Req() request: RequestWithCompany,
  ): ReturnType<CompaniesService['getCurrentCompany']> {
    if (!request.company) {
      throw new UnauthorizedException('Contexte entreprise absent.');
    }
    return this.companies.getCurrentCompany(request.company);
  }

  @Patch('current/logo')
  @UseGuards(CompanyAuthGuard, PermissionsGuard)
  @RequirePermissions(PermissionCode.companyLogoManage)
  updateCurrentCompanyLogo(
    @Body() input: UpdateCompanyLogoDto,
    @Req() request: RequestWithCompany,
  ): Promise<{ logoDataUrl: string }> {
    this.assertAllowedOrigin(request);
    if (!request.company) {
      throw new UnauthorizedException('Contexte entreprise absent.');
    }
    return this.companies.updateCompanyLogo(request.company, input);
  }

  @Delete('current/logo')
  @UseGuards(CompanyAuthGuard, PermissionsGuard)
  @RequirePermissions(PermissionCode.companyLogoManage)
  removeCurrentCompanyLogo(
    @Req() request: RequestWithCompany,
  ): Promise<{ logoDataUrl: null }> {
    this.assertAllowedOrigin(request);
    if (!request.company) {
      throw new UnauthorizedException('Contexte entreprise absent.');
    }
    return this.companies.removeCompanyLogo(request.company);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(CompanyAuthGuard)
  async logoutCompany(
    @Req() request: RequestWithCompany,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ success: true }> {
    this.assertAllowedOrigin(request);
    const context = request.company;
    if (!context) throw new UnauthorizedException('Contexte entreprise absent.');

    await this.companies.revokeCompanySession(context.sessionId);
    response.clearCookie(COMPANY_COOKIE, {
      httpOnly: true,
      secure: this.config.get('NODE_ENV') === 'production',
      sameSite: 'lax',
      path: '/',
    });
    return { success: true };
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
}

type IssuedCompanyResponse = Awaited<ReturnType<CompaniesService['selectCompany']>>;
