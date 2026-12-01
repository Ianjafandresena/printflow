import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CreateProductCategoryDto } from './dto/create-product-category.dto.js';
import { UpdateProductCategoryDto } from './dto/update-product-category.dto.js';
import { ProductCategory } from './entities/product-category.entity.js';
import { ProductCategoriesService } from './product-categories.service.js';
interface CompanyAwareRequest {
    company?: CompanyRequestContext;
}
export declare class ProductCategoriesController {
    private readonly categories;
    constructor(categories: ProductCategoriesService);
    findAll(request: CompanyAwareRequest): Promise<ProductCategory[]>;
    create(input: CreateProductCategoryDto, request: CompanyAwareRequest): Promise<ProductCategory>;
    update(id: string, input: UpdateProductCategoryDto, request: CompanyAwareRequest): Promise<ProductCategory>;
    remove(id: string, request: CompanyAwareRequest): Promise<{
        success: true;
    }>;
}
export {};
