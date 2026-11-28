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
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { UserRole } from '../users/user-role.enum.js';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto.js';
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto.js';
import { PurchaseOrder } from './entities/purchase-order.entity.js';
import { ProcurementService } from './procurement.service.js';

@Controller('purchase-orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.MANAGER)
export class ProcurementController {
  constructor(private readonly procurement: ProcurementService) {}

  @Get()
  findAll(): Promise<PurchaseOrder[]> {
    return this.procurement.findAll();
  }

  @Post()
  create(
    @Body() input: CreatePurchaseOrderDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<PurchaseOrder> {
    return this.procurement.create(input, request.user);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdatePurchaseOrderDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<PurchaseOrder> {
    return this.procurement.updateStatus(id, input, request.user);
  }
}
