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
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { hasPermission } from '../rbac/legacy-permissions.js';
import {
  CompanyOrLegacyAuthGuard,
} from '../companies/company-or-legacy-auth.guard.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { Product } from './entities/product.entity.js';
import { ProductsService } from './products.service.js';
import { CreateStockAdjustmentDto } from './dto/create-stock-adjustment.dto.js';
import { StockMovement } from './entities/stock-movement.entity.js';

interface CompanyAwareRequest extends AuthenticatedRequest {
  company?: CompanyRequestContext;
}

@Controller('products')
@UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard)
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  @RequirePermissions(PermissionCode.productsRead)
  findAll(
    @Query('includeInactive') includeInactive: string | undefined,
    @Req() request: CompanyAwareRequest,
  ): Promise<Product[]> {
    const canViewInactive = hasPermission(
      request.user.role,
      request.company,
      PermissionCode.productsReadInactive,
    );
    return this.products.findAll(
      request.user,
      canViewInactive && includeInactive === 'true',
      request.company?.companyId,
      request.company,
    );
  }

  @Get('stock-movements')
  @RequirePermissions(PermissionCode.stockMovementsRead)
  findStockMovements(
    @Req() request: CompanyAwareRequest,
    @Query('productId') productId?: string,
  ): Promise<StockMovement[]> {
    return this.products.findStockMovements(
      productId,
      request.company?.companyId,
    );
  }

  @Post()
  @RequirePermissions(PermissionCode.productsCreate)
  create(
    @Body() input: CreateProductDto,
    @Req() request: CompanyAwareRequest,
  ): Promise<Product> {
    return this.products.create(input, request.user, request.company);
  }

  @Patch(':id')
  @RequirePermissions(PermissionCode.productsUpdate)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdateProductDto,
    @Req() request: CompanyAwareRequest,
  ): Promise<Product> {
    return this.products.update(id, input, request.user, request.company);
  }

  @Post(':id/stock-adjustments')
  @RequirePermissions(PermissionCode.stockAdjust)
  adjustStock(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: CreateStockAdjustmentDto,
    @Req() request: CompanyAwareRequest,
  ): Promise<Product> {
    return this.products.adjustStock(id, input, request.user, request.company);
  }
}
