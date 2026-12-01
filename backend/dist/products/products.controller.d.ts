import type { AuthenticatedRequest } from '../auth/auth.types.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { Product } from './entities/product.entity.js';
import { ProductsService } from './products.service.js';
import { CreateStockAdjustmentDto } from './dto/create-stock-adjustment.dto.js';
import { StockMovement } from './entities/stock-movement.entity.js';
interface CompanyAwareRequest extends AuthenticatedRequest {
    company?: CompanyRequestContext;
}
export declare class ProductsController {
    private readonly products;
    constructor(products: ProductsService);
    findAll(includeInactive: string | undefined, request: CompanyAwareRequest): Promise<Product[]>;
    findStockMovements(request: CompanyAwareRequest, productId?: string): Promise<StockMovement[]>;
    create(input: CreateProductDto, request: CompanyAwareRequest): Promise<Product>;
    update(id: string, input: UpdateProductDto, request: CompanyAwareRequest): Promise<Product>;
    adjustStock(id: string, input: CreateStockAdjustmentDto, request: CompanyAwareRequest): Promise<Product>;
}
export {};
