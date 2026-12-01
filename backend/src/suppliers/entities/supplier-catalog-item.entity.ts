import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Product } from '../../products/entities/product.entity.js';
import { Supplier } from './supplier.entity.js';
import { quantityTransformer } from '../../common/utils/quantity.transformer.js';
import { SupplierAvailabilityStatus } from '../supplier-availability-status.enum.js';

@Entity({ name: 'supplier_catalog_items' })
@Index('supplier_catalog_item_unique', ['supplierId', 'productId'], {
  unique: true,
})
export class SupplierCatalogItem {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true, select: false })
  companyId!: string | null;

  @Column({ name: 'supplier_id', type: 'uuid' })
  supplierId!: string;

  @ManyToOne(() => Supplier, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'supplier_id' })
  supplier!: Supplier;

  @Column({ name: 'product_id', type: 'uuid' })
  productId!: string;

  @ManyToOne(() => Product, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'product_id' })
  product!: Product;

  @Column({ name: 'unit_price', type: 'numeric', precision: 14, scale: 2, nullable: true })
  unitPrice!: string | null;

  @Column({ name: 'package_name', type: 'varchar', length: 40, nullable: true })
  packageName!: string | null;

  @Column({ name: 'package_quantity', type: 'numeric', precision: 14, scale: 3, nullable: true, transformer: quantityTransformer })
  packageQuantity!: number | null;

  @Column({ name: 'package_price', type: 'numeric', precision: 14, scale: 2, nullable: true })
  packagePrice!: string | null;

  @Column({ name: 'available_quantity', type: 'numeric', precision: 14, scale: 3, nullable: true, transformer: quantityTransformer })
  availableQuantity!: number | null;

  @Column({
    name: 'minimum_order_quantity',
    type: 'numeric',
    precision: 14,
    scale: 3,
    nullable: true,
    transformer: quantityTransformer,
  })
  minimumOrderQuantity!: number | null;

  @Column({
    name: 'availability_status',
    type: 'varchar',
    length: 20,
    default: SupplierAvailabilityStatus.AVAILABLE,
  })
  availabilityStatus!: SupplierAvailabilityStatus;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
