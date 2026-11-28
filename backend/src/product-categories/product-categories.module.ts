import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { ProductCategory } from './entities/product-category.entity.js';
import { ProductCategoriesController } from './product-categories.controller.js';
import { ProductCategoriesService } from './product-categories.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([ProductCategory]), AuthModule],
  controllers: [ProductCategoriesController],
  providers: [ProductCategoriesService],
  exports: [ProductCategoriesService, TypeOrmModule],
})
export class ProductCategoriesModule {}
