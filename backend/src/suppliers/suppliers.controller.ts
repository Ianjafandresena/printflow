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
import type { Request } from 'express';
import { CompanyOrLegacyAuthGuard } from '../companies/company-or-legacy-auth.guard.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { CatalogItemDto } from './dto/catalog-item.dto.js';
import { CreateSupplierDto } from './dto/create-supplier.dto.js';
import { UpdateCatalogItemDto } from './dto/update-catalog-item.dto.js';
import { UpdateSupplierDto } from './dto/update-supplier.dto.js';
import { SupplierCatalogItem } from './entities/supplier-catalog-item.entity.js';
import { Supplier } from './entities/supplier.entity.js';
import { SuppliersService } from './suppliers.service.js';

interface CompanyRequest extends Request {
  company?: CompanyRequestContext;
}

@Controller('suppliers')
@UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard)
export class SuppliersController {
  constructor(private readonly suppliers: SuppliersService) {}

  @Get()
  @RequirePermissions(PermissionCode.suppliersRead)
  findAll(
    @Query('includeInactive') includeInactive: string | undefined,
    @Req() request: CompanyRequest,
  ): Promise<Supplier[]> {
    return this.suppliers.findAll(
      includeInactive === 'true',
      request.company,
    );
  }

  @Post()
  @RequirePermissions(PermissionCode.suppliersCreate)
  create(
    @Body() input: CreateSupplierDto,
    @Req() request: CompanyRequest,
  ): Promise<Supplier> {
    return this.suppliers.create(input, request.company);
  }

  @Patch(':id')
  @RequirePermissions(PermissionCode.suppliersUpdate)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdateSupplierDto,
    @Req() request: CompanyRequest,
  ): Promise<Supplier> {
    return this.suppliers.update(id, input, request.company);
  }

  @Get(':id/catalog')
  @RequirePermissions(PermissionCode.supplierCatalogRead)
  findCatalog(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: CompanyRequest,
  ): Promise<SupplierCatalogItem[]> {
    return this.suppliers.findCatalog(id, request.company);
  }

  @Post(':id/catalog')
  @RequirePermissions(PermissionCode.supplierCatalogManage)
  addCatalogItem(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: CatalogItemDto,
    @Req() request: CompanyRequest,
  ): Promise<SupplierCatalogItem> {
    return this.suppliers.addCatalogItem(id, input, request.company);
  }

  @Patch(':id/catalog/:itemId')
  @RequirePermissions(PermissionCode.supplierCatalogManage)
  updateCatalogItem(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() input: UpdateCatalogItemDto,
    @Req() request: CompanyRequest,
  ): Promise<SupplierCatalogItem> {
    return this.suppliers.updateCatalogItem(id, itemId, input, request.company);
  }
}
