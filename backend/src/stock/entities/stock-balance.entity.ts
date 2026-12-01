import {
  Column,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { quantityTransformer } from '../../common/utils/quantity.transformer.js';

@Entity({ name: 'stock_balances' })
@Index('stock_balances_company_location_product_unique', [
  'companyId',
  'locationId',
  'productId',
], { unique: true, where: '"company_id" IS NOT NULL' })
@Index('stock_balances_legacy_location_product_unique', [
  'locationId',
  'productId',
], { unique: true, where: '"company_id" IS NULL' })
export class StockBalance {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true })
  companyId!: string | null;

  @Column({ name: 'location_id', type: 'uuid' })
  locationId!: string;

  @Column({ name: 'product_id', type: 'uuid' })
  productId!: string;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 3,
    default: 0,
    transformer: quantityTransformer,
  })
  quantity!: number;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
