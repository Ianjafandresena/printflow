import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { Product } from '../products/entities/product.entity.js';
import { CreateSupplierDto } from './dto/create-supplier.dto.js';
import { CatalogItemDto } from './dto/catalog-item.dto.js';
import { UpdateCatalogItemDto } from './dto/update-catalog-item.dto.js';
import { UpdateSupplierDto } from './dto/update-supplier.dto.js';
import { SupplierCatalogItem } from './entities/supplier-catalog-item.entity.js';
import { Supplier } from './entities/supplier.entity.js';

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

  findAll(): Promise<Supplier[]> {
    return this.suppliers.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async create(input: CreateSupplierDto): Promise<Supplier> {
    return this.suppliers.save(
      this.suppliers.create({
        name: input.name,
        email: input.email || null,
        phone: input.phone || null,
        address: input.address || null,
        isActive: true,
      }),
    );
  }

  async update(id: string, input: UpdateSupplierDto): Promise<Supplier> {
    const supplier = await this.suppliers.findOneBy({ id });
    if (!supplier) throw new NotFoundException('Fournisseur introuvable.');
    Object.assign(supplier, input);
    return this.suppliers.save(supplier);
  }

  async findCatalog(supplierId: string): Promise<SupplierCatalogItem[]> {
    const supplier = await this.suppliers.findOneBy({
      id: supplierId,
      isActive: true,
    });
    if (!supplier) throw new NotFoundException('Fournisseur introuvable.');

    return this.catalog
      .createQueryBuilder('catalog')
      .innerJoinAndSelect('catalog.product', 'product')
      .where('catalog.supplierId = :supplierId', { supplierId })
      .andWhere('product.isActive = true')
      .orderBy('product.name', 'ASC')
      .getMany();
  }

  async addCatalogItem(
    supplierId: string,
    input: CatalogItemDto,
  ): Promise<SupplierCatalogItem> {
    const [supplier, product] = await Promise.all([
      this.suppliers.findOneBy({ id: supplierId, isActive: true }),
      this.products.findOneBy({ id: input.productId, isActive: true }),
    ]);
    if (!supplier) throw new NotFoundException('Fournisseur introuvable.');
    if (!product) throw new NotFoundException('Produit introuvable.');

    try {
      return await this.catalog.save(
        this.catalog.create({
          supplierId,
          productId: product.id,
          unitPrice: input.unitPrice.toFixed(2),
          availableQuantity: input.availableQuantity ?? null,
        }),
      );
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException(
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
  ): Promise<SupplierCatalogItem> {
    const item = await this.catalog.findOneBy({ id: itemId, supplierId });
    if (!item) throw new NotFoundException('Article du catalogue introuvable.');
    if (input.unitPrice !== undefined) {
      item.unitPrice = input.unitPrice.toFixed(2);
    }
    if (input.availableQuantity !== undefined) {
      item.availableQuantity = input.availableQuantity;
    }
    return this.catalog.save(item);
  }
}
