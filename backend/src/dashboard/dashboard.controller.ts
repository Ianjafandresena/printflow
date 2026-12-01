import {
  BadRequestException,
  Controller,
  Get,
  ParseUUIDPipe,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CompanyOrLegacyAuthGuard } from '../companies/company-or-legacy-auth.guard.js';
import { DashboardService } from './dashboard.service.js';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';

interface CompanyAwareRequest extends AuthenticatedRequest {
  company?: CompanyRequestContext;
}

@Controller('dashboard')
@UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard)
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get('summary')
  @RequirePermissions(PermissionCode.dashboardSummaryRead)
  getSummary(
    @Req() request: CompanyAwareRequest,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('employeeId', new ParseUUIDPipe({ optional: true })) employeeId?: string,
    @Query('type') operationType?: string,
  ) {
    if (operationType && !['SALE', 'PRINTING'].includes(operationType)) {
      throw new BadRequestException('Le type d’opération est invalide.');
    }
    return this.dashboard.getSummary(
      request.user,
      from,
      to,
      employeeId,
      operationType,
      request.company,
    );
  }

  @Get('statistics')
  @RequirePermissions(PermissionCode.dashboardStatisticsRead)
  getStatistics(
    @Req() request: CompanyAwareRequest,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('employeeId', new ParseUUIDPipe({ optional: true })) employeeId?: string,
    @Query('type') operationType?: string,
  ) {
    return this.dashboard.getStatistics(
      request.user,
      from,
      to,
      employeeId,
      operationType,
      request.company,
    );
  }
}
