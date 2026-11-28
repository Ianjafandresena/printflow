import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { UserRole } from '../users/user-role.enum.js';
import { CashService } from './cash.service.js';
import { CloseCashSessionDto } from './dto/close-cash-session.dto.js';
import { CreateCashMovementDto } from './dto/create-cash-movement.dto.js';
import { OpenCashSessionDto } from './dto/open-cash-session.dto.js';

@Controller('cash')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CashController {
  constructor(private readonly cash: CashService) {}

  @Get('current')
  current() {
    return this.cash.current();
  }

  @Post('open')
  open(
    @Body() input: OpenCashSessionDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.cash.open(input, request.user);
  }

  @Post('close')
  close(
    @Body() input: CloseCashSessionDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.cash.close(input, request.user);
  }

  @Get('movements')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  movements() {
    return this.cash.findMovementHistory();
  }

  @Get('sessions')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  sessions() {
    return this.cash.findRecentSessions();
  }

  @Post('movements')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  createMovement(
    @Body() input: CreateCashMovementDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.cash.createManualMovement(input, request.user);
  }

  @Get('report')
  @Roles(UserRole.ADMIN)
  report(
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.cash.report(from, to);
  }
}
