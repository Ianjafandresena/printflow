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
import { StockCount } from './stock-count.entity.js';
import { quantityTransformer } from '../../common/utils/quantity.transformer.js';

@Entity({ name: 'stock_count_items' })
@Index('stock_count_items_count_product_unique', ['countId', 'productId'], {
  unique: true,
})
export class StockCountItem {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true })
  companyId!: string | null;

  @Column({ name: 'count_id', type: 'uuid' })
  countId!: string;

  @ManyToOne(() => StockCount, (count) => count.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'count_id' })
  count!: Relation<StockCount>;

  @Column({ name: 'product_id', type: 'uuid' })
  productId!: string;

  @ManyToOne(() => Product, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'product_id' })
  product!: Relation<Product>;

  @Column({
    name: 'expected_quantity',
    type: 'numeric',
    precision: 14,
    scale: 3,
    transformer: quantityTransformer,
  })
  expectedQuantity!: number;

  @Column({
    name: 'counted_quantity',
    type: 'numeric',
    precision: 14,
    scale: 3,
    nullable: true,
    transformer: quantityTransformer,
  })
  countedQuantity!: number | null;

  @Column({
    name: 'quantity_change',
    type: 'numeric',
    precision: 14,
    scale: 3,
    nullable: true,
    transformer: quantityTransformer,
  })
  quantityChange!: number | null;
}
