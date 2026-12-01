import { Repository } from 'typeorm';
import { Product } from '../products/entities/product.entity.js';
import { CreateSupplierDto } from './dto/create-supplier.dto.js';
import { CatalogItemDto } from './dto/catalog-item.dto.js';
import { UpdateCatalogItemDto } from './dto/update-catalog-item.dto.js';
import { UpdateSupplierDto } from './dto/update-supplier.dto.js';
import { SupplierCatalogItem } from './entities/supplier-catalog-item.entity.js';
import { Supplier } from './entities/supplier.entity.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
export declare class SuppliersService {
    private readonly suppliers;
    private readonly catalog;
    private readonly products;
    constructor(suppliers: Repository<Supplier>, catalog: Repository<SupplierCatalogItem>, products: Repository<Product>);
    findAll(includeInactive?: boolean, company?: CompanyRequestContext): Promise<Supplier[]>;
    create(input: CreateSupplierDto, company?: CompanyRequestContext): Promise<Supplier>;
    update(id: string, input: UpdateSupplierDto, company?: CompanyRequestContext): Promise<Supplier>;
    findCatalog(supplierId: string, company?: CompanyRequestContext): Promise<SupplierCatalogItem[]>;
    addCatalogItem(supplierId: string, input: CatalogItemDto, company?: CompanyRequestContext): Promise<SupplierCatalogItem>;
    updateCatalogItem(supplierId: string, itemId: string, input: UpdateCatalogItemDto, company?: CompanyRequestContext): Promise<SupplierCatalogItem>;
    private validateCatalogPrices;
}
