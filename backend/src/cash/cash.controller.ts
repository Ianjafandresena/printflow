import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CompanyOrLegacyAuthGuard } from '../companies/company-or-legacy-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { CashService } from './cash.service.js';
import { CloseCashSessionDto } from './dto/close-cash-session.dto.js';
import { CreateCashMovementDto } from './dto/create-cash-movement.dto.js';
import { OpenCashSessionDto } from './dto/open-cash-session.dto.js';

interface CompanyAwareRequest extends AuthenticatedRequest {
  company?: CompanyRequestContext;
}

@Controller('cash')
@UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard)
export class CashController {
  constructor(private readonly cash: CashService) {}

  @Get('current')
  @RequirePermissions(PermissionCode.cashCurrentRead)
  current(@Req() request: CompanyAwareRequest) {
    return this.cash.current(request.company);
  }

  @Post('open')
  @RequirePermissions(PermissionCode.cashSessionOpen)
  open(
    @Body() input: OpenCashSessionDto,
    @Req() request: CompanyAwareRequest,
  ) {
    return this.cash.open(input, request.user, request.company);
  }

  @Post('close')
  @RequirePermissions(PermissionCode.cashSessionClose)
  close(
    @Body() input: CloseCashSessionDto,
    @Req() request: CompanyAwareRequest,
  ) {
    return this.cash.close(input, request.user, request.company);
  }

  @Get('movements')
  @RequirePermissions(PermissionCode.cashMovementsRead)
  movements(@Req() request: CompanyAwareRequest) {
    return this.cash.findMovementHistory(request.company?.companyId);
  }

  @Get('sessions')
  @RequirePermissions(PermissionCode.cashSessionsRead)
  sessions(@Req() request: CompanyAwareRequest) {
    return this.cash.findRecentSessions(request.company?.companyId);
  }

  @Post('movements')
  @RequirePermissions(PermissionCode.cashMovementsCreate)
  createMovement(
    @Body() input: CreateCashMovementDto,
    @Req() request: CompanyAwareRequest,
  ) {
    return this.cash.createManualMovement(
      input,
      request.user,
      request.company,
    );
  }

  @Get('report')
  @RequirePermissions(PermissionCode.cashReportRead)
  report(
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Req() request?: CompanyAwareRequest,
  ) {
    if (request?.company) {
      throw new ForbiddenException(
        'Le rapport global de caisse n’est pas encore isolé par entreprise.',
      );
    }
    return this.cash.report(from, to);
  }
}
