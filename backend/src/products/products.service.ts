import {
  ConflictException,
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, QueryFailedError, Repository } from 'typeorm';
import { DataSource } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { StockMovement } from './entities/stock-movement.entity.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { Product } from './entities/product.entity.js';
import { CreateStockAdjustmentDto } from './dto/create-stock-adjustment.dto.js';
import { ProductCategory } from '../product-categories/entities/product-category.entity.js';
import { validateImageDataUrl } from '../common/utils/image-data-url.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { hasPermission } from '../rbac/legacy-permissions.js';
import { applyStockOperation, defaultStockLocationId } from '../stock/stock-engine.js';

const MAX_PRODUCT_IMAGE_BYTES = 1024 * 1024;
const INVALID_PRODUCT_IMAGE_MESSAGE =
  'L’image du produit doit être une image PNG, JPEG ou WebP valide de 1 Mo maximum.';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
    @InjectRepository(ProductCategory)
    private readonly categories: Repository<ProductCategory>,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(
    actor: AuthenticatedUser,
    includeInactive = false,
    companyId?: string,
    company?: CompanyRequestContext,
  ): Promise<Product[]> {
    const products = await this.products.find({
      where: {
        companyId: companyId ?? IsNull(),
        ...(includeInactive ? {} : { isActive: true }),
      },
      order: { name: 'ASC' },
    });
    if (!hasPermission(actor.role, company, PermissionCode.productsCostRead)) {
      for (const product of products) product.averageCost = null;
    }
    return products;
  }

  async create(
    input: CreateProductDto,
    actor: AuthenticatedUser,
    company?: CompanyRequestContext,
  ): Promise<Product> {
    if (!hasPermission(actor.role, company, PermissionCode.productsCreate)) {
      throw new ForbiddenException('Permission insuffisante pour créer un produit.');
    }
    if (input.imageDataUrl) {
      validateImageDataUrl(
        input.imageDataUrl,
        MAX_PRODUCT_IMAGE_BYTES,
        INVALID_PRODUCT_IMAGE_MESSAGE,
      );
    }
    this.validatePackage(
      input.packageName,
      input.packageQuantity,
      input.packagePrice,
    );
    if (
      input.maximumStock !== undefined &&
      input.maximumStock !== null &&
      input.maximumStock < (input.minimumStock ?? 0)
    ) {
      throw new BadRequestException(
        'Le stock maximum doit être supérieur ou égal au seuil minimum.',
      );
    }
    if (input.isStockTracked === false && (input.stockQuantity ?? 0) > 0) {
      throw new BadRequestException(
        'Un produit non suivi en stock ne peut pas avoir de stock initial.',
      );
    }
    await this.ensureCategoryExists(input.category, company?.companyId);
    try {
      return await this.dataSource.transaction(async (manager) => {
        const products = manager.getRepository(Product);
        const product = await products.save(
          products.create({
            sku: input.sku,
            ...(company ? { companyId: company.companyId } : {}),
            name: input.name,
            category: input.category || null,
            unitCode: input.unitCode,
            packageName: input.packageName || null,
            packageQuantity: input.packageName
              ? input.packageQuantity!
              : null,
            packagePrice:
              input.packageName &&
              input.packagePrice !== undefined &&
              input.packagePrice !== null
                ? input.packagePrice.toFixed(2)
                : null,
            description: input.description || null,
            imageDataUrl: input.imageDataUrl ?? null,
            unitPrice: input.unitPrice.toFixed(2),
            stockQuantity: 0,
            isStockTracked: input.isStockTracked ?? true,
            averageCost:
              input.averageCost === undefined
                ? null
                : input.averageCost.toFixed(2),
            minimumStock: input.minimumStock ?? 0,
            maximumStock: input.maximumStock ?? null,
            isActive: true,
          }),
        );
        if ((input.stockQuantity ?? 0) > 0) {
          await applyStockOperation(manager, actor, company, {
            type: 'OPENING_BALANCE',
            locationId: await defaultStockLocationId(manager, company),
            sourceType: 'PRODUCT_OPENING',
            sourceId: product.id,
            sourceReference: 'Stock initial',
            reason: 'Stock initial',
            lines: [{
              productId: product.id,
              quantityChange: input.stockQuantity!,
              unitCost:
                input.averageCost === undefined
                  ? null
                  : input.averageCost.toFixed(2),
            }],
          });
        }
        return products.findOneOrFail({
          where: { id: product.id, companyId: company?.companyId ?? IsNull() },
        });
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

  async update(
    id: string,
    input: UpdateProductDto,
    actor: AuthenticatedUser,
    company?: CompanyRequestContext,
  ): Promise<Product> {
    if (!hasPermission(actor.role, company, PermissionCode.productsUpdate)) {
      throw new ForbiddenException('Permission insuffisante pour modifier un produit.');
    }
    const product = await this.products.findOneBy({
      id,
      companyId: company?.companyId ?? IsNull(),
    });
    if (!product) throw new NotFoundException('Produit introuvable.');
    if (input.isStockTracked === false && product.stockQuantity > 0) {
      throw new BadRequestException(
        'Le suivi de stock ne peut pas être désactivé tant que le stock disponible n’est pas nul.',
      );
    }
    if (input.imageDataUrl) {
      validateImageDataUrl(
        input.imageDataUrl,
        MAX_PRODUCT_IMAGE_BYTES,
        INVALID_PRODUCT_IMAGE_MESSAGE,
      );
    }
    if (input.averageCost !== undefined) {
      if (product.averageCost !== null) {
        throw new BadRequestException(
          'Le coût moyen est déjà calculé et ne peut pas être remplacé manuellement.',
        );
      }
    }
    if (input.category !== undefined) {
      await this.ensureCategoryExists(input.category, company?.companyId);
    }
    const minimumStock = input.minimumStock ?? product.minimumStock;
    const maximumStock =
      input.maximumStock === undefined ? product.maximumStock : input.maximumStock;
    if (maximumStock !== null && maximumStock < minimumStock) {
      throw new BadRequestException(
        'Le stock maximum doit être supérieur ou égal au seuil minimum.',
      );
    }
    this.validatePackage(
      input.packageName === undefined ? product.packageName : input.packageName,
      input.packageName === null
        ? null
        : input.packageQuantity === undefined
          ? product.packageQuantity
          : input.packageQuantity,
      input.packageName === null
        ? null
        : input.packagePrice === undefined
          ? product.packagePrice
          : input.packagePrice,
    );
    const { averageCost, ...changes } = input;
    Object.assign(product, changes);
    if (input.packageName === null) {
      product.packageQuantity = null;
      product.packagePrice = null;
    }
    if (averageCost !== undefined) product.averageCost = averageCost.toFixed(2);
    if (input.unitPrice !== undefined) {
      product.unitPrice = input.unitPrice.toFixed(2);
    }
    if (input.packagePrice !== undefined && input.packagePrice !== null) {
      product.packagePrice = input.packagePrice.toFixed(2);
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
    companyId?: string,
  ): Promise<void> {
    if (!category) return;
    const existing = await this.categories.findOneBy({
      name: category,
      companyId: companyId ?? IsNull(),
    });
    if (!existing) {
      throw new BadRequestException('La catégorie sélectionnée est introuvable.');
    }
  }

  private validatePackage(
    packageName: string | null | undefined,
    packageQuantity: number | null | undefined,
    packagePrice: number | string | null | undefined,
  ): void {
    const hasPackage = Boolean(packageName || packageQuantity || packagePrice);
    if (
      hasPackage &&
      (!packageName ||
        packageQuantity === null ||
        packageQuantity === undefined ||
        !packagePrice)
    ) {
      throw new BadRequestException(
        'Un conditionnement doit avoir un nom, une quantité et un prix.',
      );
    }
  }

  findStockMovements(
    productId?: string,
    companyId?: string,
  ): Promise<StockMovement[]> {
    return this.dataSource.getRepository(StockMovement).find({
      where: {
        ...(productId ? { productId } : {}),
        companyId: companyId ?? IsNull(),
      },
      relations: { product: true, createdBy: true, operation: true, location: true },
      order: { createdAt: 'DESC' },
    });
  }

  adjustStock(
    id: string,
    input: CreateStockAdjustmentDto,
    actor: AuthenticatedUser,
    company?: CompanyRequestContext,
  ): Promise<Product> {
    if (!hasPermission(actor.role, company, PermissionCode.stockAdjust)) {
      throw new ForbiddenException('Permission insuffisante pour ajuster le stock.');
    }
    return this.dataSource.transaction(async (manager) => {
      const locationId = await defaultStockLocationId(manager, company);
      await applyStockOperation(manager, actor, company, {
        type: 'ADJUSTMENT',
        locationId,
        sourceType: 'STOCK_ADJUSTMENT',
        sourceReference: input.reason,
        reason: input.reason,
        lines: [{
          productId: id,
          quantityChange: input.quantityChange,
        }],
      });
      const product = await manager.getRepository(Product).findOne({
        where: { id, companyId: company?.companyId ?? IsNull() },
      });
      if (!product) throw new NotFoundException('Produit introuvable.');
      return product;
    });
  }
}
