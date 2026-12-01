import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, QueryFailedError, Repository } from 'typeorm';
import { Product } from '../products/entities/product.entity.js';
import { CreateSupplierDto } from './dto/create-supplier.dto.js';
import { CatalogItemDto } from './dto/catalog-item.dto.js';
import { UpdateCatalogItemDto } from './dto/update-catalog-item.dto.js';
import { UpdateSupplierDto } from './dto/update-supplier.dto.js';
import { SupplierCatalogItem } from './entities/supplier-catalog-item.entity.js';
import { Supplier } from './entities/supplier.entity.js';
import { SupplierAvailabilityStatus } from './supplier-availability-status.enum.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';

@Injectable()
export class SuppliersService {
  constructor(
    @InjectRepository(Supplier)
    private readonly suppliers: Repository<Supplier>,
    @InjectRepository(SupplierCatalogItem)
    private readonly catalog: Repository<SupplierCatalogItem>,
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
  ) {}

  findAll(
    includeInactive = false,
    company?: CompanyRequestContext,
  ): Promise<Supplier[]> {
    return this.suppliers.find({
      where: {
        companyId: company?.companyId ?? IsNull(),
        ...(includeInactive ? {} : { isActive: true }),
      },
      order: { name: 'ASC' },
    });
  }

  async create(
    input: CreateSupplierDto,
    company?: CompanyRequestContext,
  ): Promise<Supplier> {
    return this.suppliers.save(
      this.suppliers.create({
        companyId: company?.companyId ?? null,
        name: input.name,
        email: input.email || null,
        phone: input.phone || null,
        address: input.address || null,
        fiscalNumber: input.fiscalNumber || null,
        paymentTerms: input.paymentTerms || null,
        usualLeadTimeDays: input.usualLeadTimeDays ?? null,
        isActive: true,
      }),
    );
  }

  async update(
    id: string,
    input: UpdateSupplierDto,
    company?: CompanyRequestContext,
  ): Promise<Supplier> {
    const supplier = await this.suppliers.findOneBy({
      id,
      companyId: company?.companyId ?? IsNull(),
    });
    if (!supplier) throw new NotFoundException('Fournisseur introuvable.');
    Object.assign(supplier, input);
    return this.suppliers.save(supplier);
  }

  async findCatalog(
    supplierId: string,
    company?: CompanyRequestContext,
  ): Promise<SupplierCatalogItem[]> {
    const supplier = await this.suppliers.findOneBy({
      id: supplierId,
      companyId: company?.companyId ?? IsNull(),
    });
    if (!supplier) throw new NotFoundException('Fournisseur introuvable.');

    const query = this.catalog
      .createQueryBuilder('catalog')
      .innerJoinAndSelect('catalog.product', 'product')
      .where('catalog.supplierId = :supplierId', { supplierId })
      .andWhere('product.isActive = true');
    if (company) {
      query.andWhere('catalog.companyId = :companyId', {
        companyId: company.companyId,
      });
    } else {
      query.andWhere('catalog.companyId IS NULL');
    }
    return query.orderBy('product.name', 'ASC').getMany();
  }

  async addCatalogItem(
    supplierId: string,
    input: CatalogItemDto,
    company?: CompanyRequestContext,
  ): Promise<SupplierCatalogItem> {
    const [supplier, product] = await Promise.all([
      this.suppliers.findOneBy({
        id: supplierId,
        isActive: true,
        companyId: company?.companyId ?? IsNull(),
      }),
      this.products.findOneBy({
        id: input.productId,
        isActive: true,
        companyId: company?.companyId ?? IsNull(),
      }),
    ]);
    if (!supplier) throw new NotFoundException('Fournisseur introuvable.');
    if (!product) throw new NotFoundException('Produit introuvable.');
    this.validateCatalogPrices(input);

    try {
      return await this.catalog.save(
        this.catalog.create({
          companyId: company?.companyId ?? null,
          supplierId,
          productId: product.id,
          unitPrice: input.unitPrice?.toFixed(2) ?? null,
          packageName: input.packageName?.trim() || null,
          packageQuantity: input.packageQuantity ?? null,
          packagePrice: input.packagePrice?.toFixed(2) ?? null,
          availableQuantity: input.availableQuantity ?? null,
          minimumOrderQuantity: input.minimumOrderQuantity ?? null,
          availabilityStatus:
            input.availabilityStatus ?? SupplierAvailabilityStatus.AVAILABLE,
        }),
      );
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new BadRequestException(
          'Ce produit figure déjà dans le catalogue du fournisseur.',
        );
      }
      throw error;
    }
  }

  async updateCatalogItem(
    supplierId: string,
    itemId: string,
    input: UpdateCatalogItemDto,
    company?: CompanyRequestContext,
  ): Promise<SupplierCatalogItem> {
    const item = await this.catalog.findOneBy({
      id: itemId,
      supplierId,
      companyId: company?.companyId ?? IsNull(),
    });
    if (!item) throw new NotFoundException('Article du catalogue introuvable.');
    this.validateCatalogPrices({
      unitPrice: input.unitPrice === undefined ? item.unitPrice : input.unitPrice,
      packageName:
        input.packageName === undefined ? item.packageName : input.packageName,
      packageQuantity:
        input.packageQuantity === undefined
          ? item.packageQuantity
          : input.packageQuantity,
      packagePrice:
        input.packagePrice === undefined ? item.packagePrice : input.packagePrice,
      minimumOrderQuantity:
        input.minimumOrderQuantity === undefined
          ? item.minimumOrderQuantity
          : input.minimumOrderQuantity,
    });
    if (input.unitPrice !== undefined) {
      item.unitPrice = input.unitPrice?.toFixed(2) ?? null;
    }
    if (input.packageName !== undefined) {
      item.packageName = input.packageName?.trim() || null;
    }
    if (input.packageQuantity !== undefined) {
      item.packageQuantity = input.packageQuantity ?? null;
    }
    if (input.packagePrice !== undefined) {
      item.packagePrice = input.packagePrice?.toFixed(2) ?? null;
    }
    if (input.availableQuantity !== undefined) {
      item.availableQuantity = input.availableQuantity;
    }
    if (input.minimumOrderQuantity !== undefined) {
      item.minimumOrderQuantity = input.minimumOrderQuantity;
    }
    if (input.availabilityStatus !== undefined) {
      item.availabilityStatus = input.availabilityStatus;
    }
    return this.catalog.save(item);
  }

  private validateCatalogPrices(input: {
    unitPrice?: number | string | null;
    packageName?: string | null;
    packageQuantity?: number | null;
    packagePrice?: number | string | null;
    minimumOrderQuantity?: number | null;
  }): void {
    const hasUnitPrice = Number(input.unitPrice) > 0;
    const hasAnyPackageField =
      Boolean(input.packageName) ||
      input.packageQuantity !== null && input.packageQuantity !== undefined ||
      input.packagePrice !== null && input.packagePrice !== undefined;
    if (!hasUnitPrice && !input.packagePrice) {
      throw new BadRequestException(
        'Saisissez un prix unitaire ou un prix de conditionnement.',
      );
    }
    if (
      hasAnyPackageField &&
      (!input.packageName?.trim() ||
        !input.packageQuantity ||
        Number(input.packageQuantity) <= 0 ||
        !input.packagePrice ||
        Number(input.packagePrice) <= 0)
    ) {
      throw new ConflictException(
        'Le nom, la quantité et le prix du conditionnement sont tous obligatoires.',
      );
    }
  }
}
