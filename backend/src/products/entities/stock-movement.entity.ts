import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { Product } from './product.entity.js';
import { StockLocation } from '../../stock/entities/stock-location.entity.js';
import { StockOperation } from '../../stock/entities/stock-operation.entity.js';
import { quantityTransformer } from '../../common/utils/quantity.transformer.js';

export type StockMovementType =
  | 'SALE'
  | 'REFUND'
  | 'RECEIPT'
  | 'ADJUSTMENT'
  | 'MANUAL_ENTRY'
  | 'INTERNAL_CONSUMPTION'
  | 'PRODUCTION_CONSUMPTION'
  | 'LOSS'
  | 'EXPIRY'
  | 'SUPPLIER_RETURN'
  | 'CUSTOMER_RETURN'
  | 'TRANSFER_IN'
  | 'TRANSFER_OUT'
  | 'INVENTORY_ADJUSTMENT'
  | 'OPENING_BALANCE'
  | 'REVERSAL'
  | 'OTHER';

@Entity({ name: 'stock_movements' })
@Index('stock_movements_product_created_idx', ['productId', 'createdAt'])
export class StockMovement {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true, select: false })
  companyId!: string | null;

  @Column({ name: 'operation_id', type: 'uuid', nullable: true })
  operationId!: string | null;

  @ManyToOne(() => StockOperation, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({ name: 'operation_id' })
  operation!: Relation<StockOperation> | null;

  @Column({ name: 'location_id', type: 'uuid', nullable: true })
  locationId!: string | null;

  @ManyToOne(() => StockLocation, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({ name: 'location_id' })
  location!: Relation<StockLocation> | null;

  @Column({ name: 'product_id', type: 'uuid' })
  productId!: string;

  @ManyToOne(() => Product, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'product_id' })
  product!: Relation<Product>;

  @Column({ type: 'varchar', length: 20 })
  type!: StockMovementType;

  @Column({ name: 'quantity_change', type: 'numeric', precision: 14, scale: 3, transformer: quantityTransformer })
  quantityChange!: number;

  @Column({ name: 'stock_before', type: 'numeric', precision: 14, scale: 3, transformer: quantityTransformer })
  stockBefore!: number;

  @Column({ name: 'stock_after', type: 'numeric', precision: 14, scale: 3, transformer: quantityTransformer })
  stockAfter!: number;

  @Column({ name: 'unit_cost', type: 'numeric', precision: 14, scale: 2, nullable: true })
  unitCost!: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  reference!: string | null;

  @Column({ type: 'text', nullable: true })
  reason!: string | null;

  @Column({ name: 'created_by_id', type: 'uuid' })
  createdById!: string;

  @Column({
    name: 'created_by_membership_id',
    type: 'uuid',
    nullable: true,
    select: false,
  })
  createdByMembershipId!: string | null;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'created_by_id' })
  createdBy!: Relation<User>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
