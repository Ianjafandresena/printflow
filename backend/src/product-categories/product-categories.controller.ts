import {
  Body,
  Controller,
  Delete,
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
import { CreateProductCategoryDto } from './dto/create-product-category.dto.js';
import { UpdateProductCategoryDto } from './dto/update-product-category.dto.js';
import { ProductCategory } from './entities/product-category.entity.js';
import { ProductCategoriesService } from './product-categories.service.js';

interface CompanyAwareRequest {
  company?: CompanyRequestContext;
}

@Controller('product-categories')
@UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard)
export class ProductCategoriesController {
  constructor(private readonly categories: ProductCategoriesService) {}

  @Get()
  @RequirePermissions(PermissionCode.categoriesRead)
  findAll(@Req() request: CompanyAwareRequest): Promise<ProductCategory[]> {
    return this.categories.findAll(request.company?.companyId);
  }

  @Post()
  @RequirePermissions(PermissionCode.categoriesCreate)
  create(
    @Body() input: CreateProductCategoryDto,
    @Req() request: CompanyAwareRequest,
  ): Promise<ProductCategory> {
    return this.categories.create(input, request.company?.companyId);
  }

  @Patch(':id')
  @RequirePermissions(PermissionCode.categoriesUpdate)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdateProductCategoryDto,
    @Req() request: CompanyAwareRequest,
  ): Promise<ProductCategory> {
    return this.categories.update(id, input, request.company?.companyId);
  }

  @Delete(':id')
  @RequirePermissions(PermissionCode.categoriesDelete)
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: CompanyAwareRequest,
  ): Promise<{ success: true }> {
    return this.categories.remove(id, request.company?.companyId);
  }
}
