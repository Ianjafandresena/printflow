import { Repository } from 'typeorm';
import { CreateProductCategoryDto } from './dto/create-product-category.dto.js';
import { UpdateProductCategoryDto } from './dto/update-product-category.dto.js';
import { ProductCategory } from './entities/product-category.entity.js';
export declare class ProductCategoriesService {
    private readonly categories;
    constructor(categories: Repository<ProductCategory>);
    findAll(companyId?: string): Promise<ProductCategory[]>;
    create(input: CreateProductCategoryDto, companyId?: string): Promise<ProductCategory>;
    update(id: string, input: UpdateProductCategoryDto, companyId?: string): Promise<ProductCategory>;
    remove(id: string, companyId?: string): Promise<{
        success: true;
    }>;
    private throwForConstraintError;
}
