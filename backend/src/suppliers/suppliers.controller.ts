import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { UserRole } from '../users/user-role.enum.js';
import { CatalogItemDto } from './dto/catalog-item.dto.js';
import { CreateSupplierDto } from './dto/create-supplier.dto.js';
import { UpdateCatalogItemDto } from './dto/update-catalog-item.dto.js';
import { UpdateSupplierDto } from './dto/update-supplier.dto.js';
import { SupplierCatalogItem } from './entities/supplier-catalog-item.entity.js';
import { Supplier } from './entities/supplier.entity.js';
import { SuppliersService } from './suppliers.service.js';

@Controller('suppliers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SuppliersController {
  constructor(private readonly suppliers: SuppliersService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  findAll(): Promise<Supplier[]> {
    return this.suppliers.findAll();
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  create(@Body() input: CreateSupplierDto): Promise<Supplier> {
    return this.suppliers.create(input);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdateSupplierDto,
  ): Promise<Supplier> {
    return this.suppliers.update(id, input);
  }

  @Get(':id/catalog')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  findCatalog(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<SupplierCatalogItem[]> {
    return this.suppliers.findCatalog(id);
  }

  @Post(':id/catalog')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  addCatalogItem(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: CatalogItemDto,
  ): Promise<SupplierCatalogItem> {
    return this.suppliers.addCatalogItem(id, input);
  }

  @Patch(':id/catalog/:itemId')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  updateCatalogItem(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() input: UpdateCatalogItemDto,
  ): Promise<SupplierCatalogItem> {
    return this.suppliers.updateCatalogItem(id, itemId, input);
  }
}
