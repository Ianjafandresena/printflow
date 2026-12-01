import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { quantityTransformer } from '../../common/utils/quantity.transformer.js';

@Entity({ name: 'products' })
@Index('products_company_id_id_unique', ['companyId', 'id'], { unique: true })
@Index('products_company_sku_unique', ['companyId', 'sku'], { unique: true })
@Index('products_legacy_sku_unique', ['sku'], {
  unique: true,
  where: '"company_id" IS NULL',
})
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true, select: false })
  companyId!: string | null;

  @Column({ type: 'varchar', length: 60 })
  sku!: string;

  @Column({ type: 'varchar', length: 160 })
  name!: string;

  @Column({ type: 'varchar', length: 80, nullable: true })
  category!: string | null;

  @Column({ name: 'unit_code', type: 'varchar', length: 10, default: 'PCE' })
  unitCode!: string;

  @Column({ name: 'package_name', type: 'varchar', length: 40, nullable: true })
  packageName!: string | null;

  @Column({
    name: 'package_quantity',
    type: 'numeric',
    precision: 14,
    scale: 3,
    nullable: true,
    transformer: quantityTransformer,
  })
  packageQuantity!: number | null;

  @Column({
    name: 'package_price',
    type: 'numeric',
    precision: 14,
    scale: 2,
    nullable: true,
  })
  packagePrice!: string | null;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ name: 'image_data_url', type: 'text', nullable: true })
  imageDataUrl!: string | null;

  @Column({ name: 'unit_price', type: 'numeric', precision: 14, scale: 2 })
  unitPrice!: string;

  @Column({ name: 'is_stock_tracked', type: 'boolean', default: true })
  isStockTracked!: boolean;

  @Column({ name: 'average_cost', type: 'numeric', precision: 14, scale: 2, nullable: true })
  averageCost!: string | null;

  @Column({
    name: 'stock_quantity',
    type: 'numeric',
    precision: 14,
    scale: 3,
    default: 0,
    transformer: quantityTransformer,
  })
  stockQuantity!: number;

  @Column({
    name: 'minimum_stock',
    type: 'numeric',
    precision: 14,
    scale: 3,
    default: 0,
    transformer: quantityTransformer,
  })
  minimumStock!: number;

  @Column({
    name: 'maximum_stock',
    type: 'numeric',
    precision: 14,
    scale: 3,
    nullable: true,
    transformer: quantityTransformer,
  })
  maximumStock!: number | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
