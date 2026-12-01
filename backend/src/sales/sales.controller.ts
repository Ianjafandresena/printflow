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
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { CompanyOrLegacyAuthGuard } from '../companies/company-or-legacy-auth.guard.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { CreateSaleDto } from './dto/create-sale.dto.js';
import { CollectSalePaymentDto } from './dto/collect-sale-payment.dto.js';
import { RefundSaleDto } from './dto/refund-sale.dto.js';
import { Sale } from './entities/sale.entity.js';
import { SalesService } from './sales.service.js';

interface CompanyAwareRequest extends AuthenticatedRequest {
  company?: CompanyRequestContext;
}

@Controller('sales')
@UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard)
export class SalesController {
  constructor(private readonly sales: SalesService) {}

  @Get()
  @RequirePermissions(PermissionCode.salesRead)
  findAll(@Req() request: CompanyAwareRequest): Promise<Sale[]> {
    return this.sales.findAll(request.user, request.company);
  }

  @Get(':id')
  @RequirePermissions(PermissionCode.salesRead)
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: CompanyAwareRequest,
  ): Promise<Sale> {
    return this.sales.findOne(id, request.user, request.company);
  }

  @Post()
  @RequirePermissions(PermissionCode.salesCreate)
  create(
    @Body() input: CreateSaleDto,
    @Req() request: CompanyAwareRequest,
  ): Promise<Sale> {
    return this.sales.create(input, request.user, request.company);
  }

  @Patch(':id/payment')
  @RequirePermissions(PermissionCode.salesPaymentCollect)
  collectPayment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: CollectSalePaymentDto,
    @Req() request: CompanyAwareRequest,
  ): Promise<Sale> {
    return this.sales.collectPayment(id, input, request.user, request.company);
  }

  @Post(':id/refund')
  @RequirePermissions(PermissionCode.salesRefund)
  refund(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: RefundSaleDto,
    @Req() request: CompanyAwareRequest,
  ): Promise<Sale> {
    return this.sales.refund(id, input, request.user, request.company);
  }
}
