import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { quantityTransformer } from '../../common/utils/quantity.transformer.js';
import { Product } from '../../products/entities/product.entity.js';
import { StockOperation } from './stock-operation.entity.js';

@Entity({ name: 'stock_operation_lines' })
@Index('stock_operation_lines_company_operation_product_unique', ['companyId', 'operationId', 'productId'], {
  unique: true,
  where: '"company_id" IS NOT NULL',
})
@Index('stock_operation_lines_legacy_operation_product_unique', ['operationId', 'productId'], {
  unique: true,
  where: '"company_id" IS NULL',
})
export class StockOperationLine {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true })
  companyId!: string | null;

  @Column({ name: 'operation_id', type: 'uuid' })
  operationId!: string;

  @ManyToOne(() => StockOperation, (operation) => operation.lines, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'operation_id' })
  operation!: Relation<StockOperation>;

  @Column({ name: 'product_id', type: 'uuid' })
  productId!: string;

  @ManyToOne(() => Product, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'product_id' })
  product!: Relation<Product>;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 3,
    transformer: quantityTransformer,
  })
  quantity!: number;
}
