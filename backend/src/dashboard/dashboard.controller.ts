import {
  BadRequestException,
  Controller,
  Get,
  ParseUUIDPipe,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { DashboardService } from './dashboard.service.js';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get('summary')
  getSummary(
    @Req() request: AuthenticatedRequest,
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
    );
  }

  @Get('statistics')
  getStatistics(
    @Req() request: AuthenticatedRequest,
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
    );
  }
}
