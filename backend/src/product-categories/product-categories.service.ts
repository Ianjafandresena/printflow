import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { CreateProductCategoryDto } from './dto/create-product-category.dto.js';
import { UpdateProductCategoryDto } from './dto/update-product-category.dto.js';
import { ProductCategory } from './entities/product-category.entity.js';

@Injectable()
export class ProductCategoriesService {
  constructor(
    @InjectRepository(ProductCategory)
    private readonly categories: Repository<ProductCategory>,
  ) {}

  findAll(): Promise<ProductCategory[]> {
    return this.categories.find({ order: { name: 'ASC' } });
  }

  async create(input: CreateProductCategoryDto): Promise<ProductCategory> {
    try {
      return await this.categories.save(
        this.categories.create({ name: input.name }),
      );
    } catch (error) {
      this.throwForConstraintError(error);
      throw error;
    }
  }

  async update(
    id: string,
    input: UpdateProductCategoryDto,
  ): Promise<ProductCategory> {
    const category = await this.categories.findOneBy({ id });
    if (!category) throw new NotFoundException('Catégorie introuvable.');

    category.name = input.name;
    try {
      return await this.categories.save(category);
    } catch (error) {
      this.throwForConstraintError(error);
      throw error;
    }
  }

  async remove(id: string): Promise<{ success: true }> {
    const category = await this.categories.findOneBy({ id });
    if (!category) throw new NotFoundException('Catégorie introuvable.');

    try {
      await this.categories.remove(category);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23503'
      ) {
        throw new ConflictException(
          'Cette catégorie est utilisée par des produits et ne peut pas être supprimée.',
        );
      }
      throw error;
    }
    return { success: true };
  }

  private throwForConstraintError(error: unknown): void {
    if (
      error instanceof QueryFailedError &&
      (error.driverError as { code?: string }).code === '23505'
    ) {
      throw new ConflictException('Cette catégorie existe déjà.');
    }
  }
}
