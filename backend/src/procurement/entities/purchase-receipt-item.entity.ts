import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { quantityTransformer } from '../../common/utils/quantity.transformer.js';
import { Product } from '../../products/entities/product.entity.js';
import { PurchaseOrderItem } from './purchase-order-item.entity.js';
import { PurchaseReceipt } from './purchase-receipt.entity.js';

@Entity({ name: 'purchase_receipt_items' })
export class PurchaseReceiptItem {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true, select: false })
  companyId!: string | null;

  @Column({ name: 'purchase_receipt_id', type: 'uuid' })
  purchaseReceiptId!: string;

  @ManyToOne(() => PurchaseReceipt, (receipt) => receipt.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'purchase_receipt_id' })
  receipt!: Relation<PurchaseReceipt>;

  @Column({ name: 'purchase_order_id', type: 'uuid' })
  purchaseOrderId!: string;

  @Column({ name: 'purchase_order_item_id', type: 'uuid' })
  purchaseOrderItemId!: string;

  @ManyToOne(() => PurchaseOrderItem, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'purchase_order_item_id' })
  purchaseOrderItem!: Relation<PurchaseOrderItem>;

  @Column({ name: 'product_id', type: 'uuid' })
  productId!: string;

  @ManyToOne(() => Product, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'product_id' })
  product!: Relation<Product>;

  @Column({ name: 'product_name', type: 'varchar', length: 160 })
  productName!: string;

  @Column({ name: 'accepted_quantity', type: 'numeric', precision: 14, scale: 3, transformer: quantityTransformer })
  acceptedQuantity!: number;

  @Column({ name: 'rejected_quantity', type: 'numeric', precision: 14, scale: 3, transformer: quantityTransformer })
  rejectedQuantity!: number;

  @Column({ type: 'text', nullable: true })
  observations!: string | null;
}
