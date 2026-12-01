import { Repository } from 'typeorm';
import { DataSource } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { StockMovement } from './entities/stock-movement.entity.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { Product } from './entities/product.entity.js';
import { CreateStockAdjustmentDto } from './dto/create-stock-adjustment.dto.js';
import { ProductCategory } from '../product-categories/entities/product-category.entity.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
export declare class ProductsService {
    private readonly products;
    private readonly categories;
    private readonly dataSource;
    constructor(products: Repository<Product>, categories: Repository<ProductCategory>, dataSource: DataSource);
    findAll(actor: AuthenticatedUser, includeInactive?: boolean, companyId?: string, company?: CompanyRequestContext): Promise<Product[]>;
    create(input: CreateProductDto, actor: AuthenticatedUser, company?: CompanyRequestContext): Promise<Product>;
    update(id: string, input: UpdateProductDto, actor: AuthenticatedUser, company?: CompanyRequestContext): Promise<Product>;
    private ensureCategoryExists;
    private validatePackage;
    findStockMovements(productId?: string, companyId?: string): Promise<StockMovement[]>;
    adjustStock(id: string, input: CreateStockAdjustmentDto, actor: AuthenticatedUser, company?: CompanyRequestContext): Promise<Product>;
}
