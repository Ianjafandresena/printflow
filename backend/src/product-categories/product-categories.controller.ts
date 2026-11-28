import {
  Body,
  Controller,
  Delete,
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
import { CreateProductCategoryDto } from './dto/create-product-category.dto.js';
import { UpdateProductCategoryDto } from './dto/update-product-category.dto.js';
import { ProductCategory } from './entities/product-category.entity.js';
import { ProductCategoriesService } from './product-categories.service.js';

const MANAGERS = [UserRole.ADMIN, UserRole.MANAGER];

@Controller('product-categories')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductCategoriesController {
  constructor(private readonly categories: ProductCategoriesService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.EMPLOYEE)
  findAll(): Promise<ProductCategory[]> {
    return this.categories.findAll();
  }

  @Post()
  @Roles(...MANAGERS)
  create(
    @Body() input: CreateProductCategoryDto,
  ): Promise<ProductCategory> {
    return this.categories.create(input);
  }

  @Patch(':id')
  @Roles(...MANAGERS)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdateProductCategoryDto,
  ): Promise<ProductCategory> {
    return this.categories.update(id, input);
  }

  @Delete(':id')
  @Roles(...MANAGERS)
  remove(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ success: true }> {
    return this.categories.remove(id);
  }
}
