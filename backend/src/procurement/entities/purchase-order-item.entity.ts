import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Product } from '../../products/entities/product.entity.js';
import { SupplierCatalogItem } from '../../suppliers/entities/supplier-catalog-item.entity.js';
import { PurchaseOrder } from './purchase-order.entity.js';
import { quantityTransformer } from '../../common/utils/quantity.transformer.js';

@Entity({ name: 'purchase_order_items' })
export class PurchaseOrderItem {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true, select: false })
  companyId!: string | null;

  @Column({ name: 'purchase_order_id', type: 'uuid' })
  purchaseOrderId!: string;

  @ManyToOne(() => PurchaseOrder, (order) => order.items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'purchase_order_id' })
  order!: Relation<PurchaseOrder>;

  @Column({ name: 'catalog_item_id', type: 'uuid' })
  catalogItemId!: string;

  @ManyToOne(() => SupplierCatalogItem, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'catalog_item_id' })
  catalogItem!: SupplierCatalogItem;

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

  @Column({ name: 'unit_type', type: 'varchar', length: 4, default: 'BASE' })
  unitType!: 'BASE' | 'PACK';

  @Column({ name: 'unit_price', type: 'numeric', precision: 14, scale: 2 })
  unitPrice!: string;

  @Column({ type: 'numeric', precision: 16, scale: 2 })
  subtotal!: string;
}
