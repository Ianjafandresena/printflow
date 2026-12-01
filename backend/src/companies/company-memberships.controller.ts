import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import {
  CompanyAuthGuard,
  CompanyRequestContext,
} from './company-auth.guard.js';
import { CompanyMembershipsService } from './company-memberships.service.js';
import { CreateCompanyMemberDto } from './dto/create-company-member.dto.js';
import { UpdateCompanyMembershipDto } from './dto/update-company-membership.dto.js';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';

interface CompanyRequest extends Request {
  company?: CompanyRequestContext;
}

@Controller('companies/members')
@UseGuards(CompanyAuthGuard, PermissionsGuard)
export class CompanyMembershipsController {
  constructor(
    private readonly members: CompanyMembershipsService,
    private readonly config: ConfigService,
  ) {}

  @Get()
  @RequirePermissions(PermissionCode.membersRead)
  list(@Req() request: CompanyRequest) {
    return this.members.list(this.requireContext(request));
  }

  @Post()
  @RequirePermissions(PermissionCode.membersCreate)
  create(
    @Body() input: CreateCompanyMemberDto,
    @Req() request: CompanyRequest,
  ) {
    this.assertAllowedOrigin(request);
    return this.members.create(this.requireContext(request), input);
  }

  @Patch(':membershipId')
  @RequirePermissions(PermissionCode.membersUpdate)
  update(
    @Param('membershipId') membershipId: string,
    @Body() input: UpdateCompanyMembershipDto,
    @Req() request: CompanyRequest,
  ) {
    this.assertAllowedOrigin(request);
    return this.members.update(
      this.requireContext(request),
      membershipId,
      input,
    );
  }

  private requireContext(request: CompanyRequest): CompanyRequestContext {
    if (!request.company) {
      throw new UnauthorizedException('Contexte entreprise absent.');
    }
    return request.company;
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
