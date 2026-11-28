import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { UserRole } from '../users/user-role.enum.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { Product } from './entities/product.entity.js';
import { ProductsService } from './products.service.js';
import { CreateStockAdjustmentDto } from './dto/create-stock-adjustment.dto.js';
import { StockMovement } from './entities/stock-movement.entity.js';

@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.EMPLOYEE)
  findAll(
    @Query('includeInactive') includeInactive: string | undefined,
    @Req() request: AuthenticatedRequest,
  ): Promise<Product[]> {
    const canViewInactive = request.user.role !== UserRole.EMPLOYEE;
    return this.products.findAll(
      request.user,
      canViewInactive && includeInactive === 'true',
    );
  }

  @Get('stock-movements')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  findStockMovements(
    @Query('productId') productId?: string,
  ): Promise<StockMovement[]> {
    return this.products.findStockMovements(productId);
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  create(
    @Body() input: CreateProductDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<Product> {
    return this.products.create(input, request.user);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdateProductDto,
  ): Promise<Product> {
    return this.products.update(id, input);
  }

  @Post(':id/stock-adjustments')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  adjustStock(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: CreateStockAdjustmentDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<Product> {
    return this.products.adjustStock(id, input, request.user);
  }
}
