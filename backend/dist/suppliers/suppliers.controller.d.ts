import type { Request } from 'express';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CatalogItemDto } from './dto/catalog-item.dto.js';
import { CreateSupplierDto } from './dto/create-supplier.dto.js';
import { UpdateCatalogItemDto } from './dto/update-catalog-item.dto.js';
import { UpdateSupplierDto } from './dto/update-supplier.dto.js';
import { SupplierCatalogItem } from './entities/supplier-catalog-item.entity.js';
import { Supplier } from './entities/supplier.entity.js';
import { SuppliersService } from './suppliers.service.js';
interface CompanyRequest extends Request {
    company?: CompanyRequestContext;
}
export declare class SuppliersController {
    private readonly suppliers;
    constructor(suppliers: SuppliersService);
    findAll(includeInactive: string | undefined, request: CompanyRequest): Promise<Supplier[]>;
    create(input: CreateSupplierDto, request: CompanyRequest): Promise<Supplier>;
    update(id: string, input: UpdateSupplierDto, request: CompanyRequest): Promise<Supplier>;
    findCatalog(id: string, request: CompanyRequest): Promise<SupplierCatalogItem[]>;
    addCatalogItem(id: string, input: CatalogItemDto, request: CompanyRequest): Promise<SupplierCatalogItem>;
    updateCatalogItem(id: string, itemId: string, input: UpdateCatalogItemDto, request: CompanyRequest): Promise<SupplierCatalogItem>;
}
export {};
