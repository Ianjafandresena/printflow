import {
  ConflictException,
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { DataSource } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { UserRole } from '../users/user-role.enum.js';
import { StockMovement } from './entities/stock-movement.entity.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { Product } from './entities/product.entity.js';
import { CreateStockAdjustmentDto } from './dto/create-stock-adjustment.dto.js';
import { ProductCategory } from '../product-categories/entities/product-category.entity.js';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
    @InjectRepository(ProductCategory)
    private readonly categories: Repository<ProductCategory>,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(actor: AuthenticatedUser, includeInactive = false): Promise<Product[]> {
    const products = await this.products.find({
      where: includeInactive ? {} : { isActive: true },
      order: { name: 'ASC' },
    });
    if (actor.role === UserRole.EMPLOYEE) {
      for (const product of products) product.averageCost = null;
    }
    return products;
  }

  async create(
    input: CreateProductDto,
    actor: AuthenticatedUser,
  ): Promise<Product> {
    await this.ensureCategoryExists(input.category);
    try {
      return await this.dataSource.transaction(async (manager) => {
        const products = manager.getRepository(Product);
        const product = await products.save(
          products.create({
            sku: input.sku,
            name: input.name,
            category: input.category || null,
            description: input.description || null,
            unitPrice: input.unitPrice.toFixed(2),
            stockQuantity: input.stockQuantity ?? 0,
            averageCost:
              input.averageCost === undefined
                ? null
                : input.averageCost.toFixed(2),
            minimumStock: input.minimumStock ?? 0,
            isActive: true,
          }),
        );
        if (product.stockQuantity > 0) {
          await manager.save(
            StockMovement,
            manager.create(StockMovement, {
              productId: product.id,
              type: 'ADJUSTMENT',
              quantityChange: product.stockQuantity,
              stockBefore: 0,
              stockAfter: product.stockQuantity,
              unitCost: product.averageCost,
              reason: 'Stock initial',
              createdById: actor.id,
            }),
          );
        }
        return product;
      });
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException('Ce code produit existe déjà.');
      }
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23503'
      ) {
        throw new BadRequestException('La catégorie sélectionnée est introuvable.');
      }
      throw error;
    }
  }

  async update(id: string, input: UpdateProductDto): Promise<Product> {
    const product = await this.products.findOneBy({ id });
    if (!product) throw new NotFoundException('Produit introuvable.');
    if (input.averageCost !== undefined) {
      if (product.averageCost !== null) {
        throw new BadRequestException(
          'Le coût moyen est déjà calculé et ne peut pas être remplacé manuellement.',
        );
      }
    }
    if (input.category !== undefined) {
      await this.ensureCategoryExists(input.category);
    }
    const { averageCost, ...changes } = input;
    Object.assign(product, changes);
    if (averageCost !== undefined) product.averageCost = averageCost.toFixed(2);
    if (input.unitPrice !== undefined) {
      product.unitPrice = input.unitPrice.toFixed(2);
    }
    try {
      return await this.products.save(product);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException('Ce code produit existe déjà.');
      }
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23503'
      ) {
        throw new BadRequestException('La catégorie sélectionnée est introuvable.');
      }
      throw error;
    }
  }

  private async ensureCategoryExists(
    category: string | null | undefined,
  ): Promise<void> {
    if (!category) return;
    const existing = await this.categories.findOneBy({ name: category });
    if (!existing) {
      throw new BadRequestException('La catégorie sélectionnée est introuvable.');
    }
  }

  findStockMovements(productId?: string): Promise<StockMovement[]> {
    return this.dataSource.getRepository(StockMovement).find({
      where: productId ? { productId } : {},
      relations: { product: true, createdBy: true },
      order: { createdAt: 'DESC' },
      take: 200,
    });
  }

  adjustStock(
    id: string,
    input: CreateStockAdjustmentDto,
    actor: AuthenticatedUser,
  ): Promise<Product> {
    return this.dataSource.transaction(async (manager) => {
      const products = manager.getRepository(Product);
      const product = await products.findOne({
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!product) throw new NotFoundException('Produit introuvable.');
      const stockBefore = product.stockQuantity;
      const stockAfter = stockBefore + input.quantityChange;
      if (stockAfter < 0) {
        throw new BadRequestException('Le stock ne peut pas devenir négatif.');
      }
      product.stockQuantity = stockAfter;
      await products.save(product);
      await manager.save(
        StockMovement,
        manager.create(StockMovement, {
          productId: product.id,
          type: 'ADJUSTMENT',
          quantityChange: input.quantityChange,
          stockBefore,
          stockAfter,
          unitCost: product.averageCost,
          reason: input.reason,
          createdById: actor.id,
        }),
      );
      return product;
    });
  }
}
