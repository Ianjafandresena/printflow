import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'stock_value_snapshots' })
@Index('stock_value_snapshots_company_created_idx', ['companyId', 'createdAt'])
export class StockValueSnapshot {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true })
  companyId!: string | null;

  @Column({ name: 'operation_id', type: 'uuid', nullable: true })
  operationId!: string | null;

  @Column({ name: 'location_id', type: 'uuid', nullable: true })
  locationId!: string | null;

  @Column({ name: 'stock_value', type: 'numeric', precision: 18, scale: 2, nullable: true })
  stockValue!: string | null;

  @Column({ name: 'unknown_cost_count', type: 'integer', default: 0 })
  unknownCostCount!: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
