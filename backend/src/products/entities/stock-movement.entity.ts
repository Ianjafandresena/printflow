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

export type StockMovementType = 'SALE' | 'REFUND' | 'RECEIPT' | 'ADJUSTMENT';

@Entity({ name: 'stock_movements' })
@Index('stock_movements_product_created_idx', ['productId', 'createdAt'])
export class StockMovement {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'product_id', type: 'uuid' })
  productId!: string;

  @ManyToOne(() => Product, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'product_id' })
  product!: Relation<Product>;

  @Column({ type: 'varchar', length: 20 })
  type!: StockMovementType;

  @Column({ name: 'quantity_change', type: 'integer' })
  quantityChange!: number;

  @Column({ name: 'stock_before', type: 'integer' })
  stockBefore!: number;

  @Column({ name: 'stock_after', type: 'integer' })
  stockAfter!: number;

  @Column({ name: 'unit_cost', type: 'numeric', precision: 14, scale: 2, nullable: true })
  unitCost!: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  reference!: string | null;

  @Column({ type: 'text', nullable: true })
  reason!: string | null;

  @Column({ name: 'created_by_id', type: 'uuid' })
  createdById!: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'created_by_id' })
  createdBy!: Relation<User>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
