import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { UserRole } from '../users/user-role.enum.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { CreateSaleDto } from './dto/create-sale.dto.js';
import { CollectSalePaymentDto } from './dto/collect-sale-payment.dto.js';
import { RefundSaleDto } from './dto/refund-sale.dto.js';
import { Sale } from './entities/sale.entity.js';
import { SalesService } from './sales.service.js';

@Controller('sales')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SalesController {
  constructor(private readonly sales: SalesService) {}

  @Get()
  findAll(@Req() request: AuthenticatedRequest): Promise<Sale[]> {
    return this.sales.findAll(request.user);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<Sale> {
    return this.sales.findOne(id, request.user);
  }

  @Post()
  create(
    @Body() input: CreateSaleDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<Sale> {
    return this.sales.create(input, request.user);
  }

  @Patch(':id/payment')
  collectPayment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: CollectSalePaymentDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<Sale> {
    return this.sales.collectPayment(id, input, request.user);
  }

  @Post(':id/refund')
  @Roles(UserRole.ADMIN)
  refund(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: RefundSaleDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<Sale> {
    return this.sales.refund(id, input, request.user);
  }
}
