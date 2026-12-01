import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Product } from '../../products/entities/product.entity.js';
import { Sale } from './sale.entity.js';
import { quantityTransformer } from '../../common/utils/quantity.transformer.js';

@Entity({ name: 'sale_items' })
@Index('sale_items_company_sale_idx', ['companyId', 'saleId'])
export class SaleItem {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true, select: false })
  companyId!: string | null;

  @Column({ name: 'sale_id', type: 'uuid' })
  saleId!: string;

  @ManyToOne(() => Sale, (sale) => sale.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sale_id' })
  sale!: Relation<Sale>;

  @Column({ name: 'product_id', type: 'uuid' })
  productId!: string;

  @ManyToOne(() => Product, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'product_id' })
  product!: Product;

  @Column({ name: 'product_name', type: 'varchar', length: 160 })
  productName!: string;

  @Column({ type: 'numeric', precision: 14, scale: 3, transformer: quantityTransformer })
  quantity!: number;

  @Column({ name: 'base_quantity', type: 'numeric', precision: 14, scale: 3, transformer: quantityTransformer })
  baseQuantity!: number;

  @Column({ name: 'unit_label', type: 'varchar', length: 40, default: 'pce' })
  unitLabel!: string;

  @Column({ name: 'unit_price', type: 'numeric', precision: 14, scale: 2 })
  unitPrice!: string;

  @Column({ name: 'unit_cost', type: 'numeric', precision: 14, scale: 2, nullable: true })
  unitCost!: string | null;

  @Column({ type: 'numeric', precision: 16, scale: 2 })
  subtotal!: string;
}
