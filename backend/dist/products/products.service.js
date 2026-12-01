var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { ConflictException, BadRequestException, ForbiddenException, Injectable, NotFoundException, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, QueryFailedError, Repository } from 'typeorm';
import { DataSource } from 'typeorm';
import { StockMovement } from './entities/stock-movement.entity.js';
import { Product } from './entities/product.entity.js';
import { ProductCategory } from '../product-categories/entities/product-category.entity.js';
import { validateImageDataUrl } from '../common/utils/image-data-url.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { hasPermission } from '../rbac/legacy-permissions.js';
import { applyStockOperation, defaultStockLocationId } from '../stock/stock-engine.js';
const MAX_PRODUCT_IMAGE_BYTES = 1024 * 1024;
const INVALID_PRODUCT_IMAGE_MESSAGE = 'L’image du produit doit être une image PNG, JPEG ou WebP valide de 1 Mo maximum.';
let ProductsService = class ProductsService {
    products;
    categories;
    dataSource;
    constructor(products, categories, dataSource) {
        this.products = products;
        this.categories = categories;
        this.dataSource = dataSource;
    }
    async findAll(actor, includeInactive = false, companyId, company) {
        const products = await this.products.find({
            where: {
                companyId: companyId ?? IsNull(),
                ...(includeInactive ? {} : { isActive: true }),
            },
            order: { name: 'ASC' },
        });
        if (!hasPermission(actor.role, company, PermissionCode.productsCostRead)) {
            for (const product of products)
                product.averageCost = null;
        }
        return products;
    }
    async create(input, actor, company) {
        if (!hasPermission(actor.role, company, PermissionCode.productsCreate)) {
            throw new ForbiddenException('Permission insuffisante pour créer un produit.');
        }
        if (input.imageDataUrl) {
            validateImageDataUrl(input.imageDataUrl, MAX_PRODUCT_IMAGE_BYTES, INVALID_PRODUCT_IMAGE_MESSAGE);
        }
        this.validatePackage(input.packageName, input.packageQuantity, input.packagePrice);
        if (input.maximumStock !== undefined &&
            input.maximumStock !== null &&
            input.maximumStock < (input.minimumStock ?? 0)) {
            throw new BadRequestException('Le stock maximum doit être supérieur ou égal au seuil minimum.');
        }
        if (input.isStockTracked === false && (input.stockQuantity ?? 0) > 0) {
            throw new BadRequestException('Un produit non suivi en stock ne peut pas avoir de stock initial.');
        }
        await this.ensureCategoryExists(input.category, company?.companyId);
        try {
            return await this.dataSource.transaction(async (manager) => {
                const products = manager.getRepository(Product);
                const product = await products.save(products.create({
                    sku: input.sku,
                    ...(company ? { companyId: company.companyId } : {}),
                    name: input.name,
                    category: input.category || null,
                    unitCode: input.unitCode,
                    packageName: input.packageName || null,
                    packageQuantity: input.packageName
                        ? input.packageQuantity
                        : null,
                    packagePrice: input.packageName &&
                        input.packagePrice !== undefined &&
                        input.packagePrice !== null
                        ? input.packagePrice.toFixed(2)
                        : null,
                    description: input.description || null,
                    imageDataUrl: input.imageDataUrl ?? null,
                    unitPrice: input.unitPrice.toFixed(2),
                    stockQuantity: 0,
                    isStockTracked: input.isStockTracked ?? true,
                    averageCost: input.averageCost === undefined
                        ? null
                        : input.averageCost.toFixed(2),
                    minimumStock: input.minimumStock ?? 0,
                    maximumStock: input.maximumStock ?? null,
                    isActive: true,
                }));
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
                                quantityChange: input.stockQuantity,
                                unitCost: input.averageCost === undefined
                                    ? null
                                    : input.averageCost.toFixed(2),
                            }],
                    });
                }
                return products.findOneOrFail({
                    where: { id: product.id, companyId: company?.companyId ?? IsNull() },
                });
            });
        }
        catch (error) {
            if (error instanceof QueryFailedError &&
                error.driverError.code === '23505') {
                throw new ConflictException('Ce code produit existe déjà.');
            }
            if (error instanceof QueryFailedError &&
                error.driverError.code === '23503') {
                throw new BadRequestException('La catégorie sélectionnée est introuvable.');
            }
            throw error;
        }
    }
    async update(id, input, actor, company) {
        if (!hasPermission(actor.role, company, PermissionCode.productsUpdate)) {
            throw new ForbiddenException('Permission insuffisante pour modifier un produit.');
        }
        const product = await this.products.findOneBy({
            id,
            companyId: company?.companyId ?? IsNull(),
        });
        if (!product)
            throw new NotFoundException('Produit introuvable.');
        if (input.isStockTracked === false && product.stockQuantity > 0) {
            throw new BadRequestException('Le suivi de stock ne peut pas être désactivé tant que le stock disponible n’est pas nul.');
        }
        if (input.imageDataUrl) {
            validateImageDataUrl(input.imageDataUrl, MAX_PRODUCT_IMAGE_BYTES, INVALID_PRODUCT_IMAGE_MESSAGE);
        }
        if (input.averageCost !== undefined) {
            if (product.averageCost !== null) {
                throw new BadRequestException('Le coût moyen est déjà calculé et ne peut pas être remplacé manuellement.');
            }
        }
        if (input.category !== undefined) {
            await this.ensureCategoryExists(input.category, company?.companyId);
        }
        const minimumStock = input.minimumStock ?? product.minimumStock;
        const maximumStock = input.maximumStock === undefined ? product.maximumStock : input.maximumStock;
        if (maximumStock !== null && maximumStock < minimumStock) {
            throw new BadRequestException('Le stock maximum doit être supérieur ou égal au seuil minimum.');
        }
        this.validatePackage(input.packageName === undefined ? product.packageName : input.packageName, input.packageName === null
            ? null
            : input.packageQuantity === undefined
                ? product.packageQuantity
                : input.packageQuantity, input.packageName === null
            ? null
            : input.packagePrice === undefined
                ? product.packagePrice
                : input.packagePrice);
        const { averageCost, ...changes } = input;
        Object.assign(product, changes);
        if (input.packageName === null) {
            product.packageQuantity = null;
            product.packagePrice = null;
        }
        if (averageCost !== undefined)
            product.averageCost = averageCost.toFixed(2);
        if (input.unitPrice !== undefined) {
            product.unitPrice = input.unitPrice.toFixed(2);
        }
        if (input.packagePrice !== undefined && input.packagePrice !== null) {
            product.packagePrice = input.packagePrice.toFixed(2);
        }
        try {
            return await this.products.save(product);
        }
        catch (error) {
            if (error instanceof QueryFailedError &&
                error.driverError.code === '23505') {
                throw new ConflictException('Ce code produit existe déjà.');
            }
            if (error instanceof QueryFailedError &&
                error.driverError.code === '23503') {
                throw new BadRequestException('La catégorie sélectionnée est introuvable.');
            }
            throw error;
        }
    }
    async ensureCategoryExists(category, companyId) {
        if (!category)
            return;
        const existing = await this.categories.findOneBy({
            name: category,
            companyId: companyId ?? IsNull(),
        });
        if (!existing) {
            throw new BadRequestException('La catégorie sélectionnée est introuvable.');
        }
    }
    validatePackage(packageName, packageQuantity, packagePrice) {
        const hasPackage = Boolean(packageName || packageQuantity || packagePrice);
        if (hasPackage &&
            (!packageName ||
                packageQuantity === null ||
                packageQuantity === undefined ||
                !packagePrice)) {
            throw new BadRequestException('Un conditionnement doit avoir un nom, une quantité et un prix.');
        }
    }
    findStockMovements(productId, companyId) {
        return this.dataSource.getRepository(StockMovement).find({
            where: {
                ...(productId ? { productId } : {}),
                companyId: companyId ?? IsNull(),
            },
            relations: { product: true, createdBy: true, operation: true, location: true },
            order: { createdAt: 'DESC' },
        });
    }
    adjustStock(id, input, actor, company) {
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
            if (!product)
                throw new NotFoundException('Produit introuvable.');
            return product;
        });
    }
};
ProductsService = __decorate([
    Injectable(),
    __param(0, InjectRepository(Product)),
    __param(1, InjectRepository(ProductCategory)),
    __metadata("design:paramtypes", [Repository,
        Repository,
        DataSource])
], ProductsService);
export { ProductsService };
//# sourceMappingURL=products.service.js.map