import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { StockCountItem } from './stock-count-item.entity.js';
import { StockLocation } from './stock-location.entity.js';

export type StockCountStatus = 'DRAFT' | 'VALIDATED' | 'CANCELLED';

@Entity({ name: 'stock_counts' })
@Index('stock_counts_company_reference_unique', ['companyId', 'reference'], {
  unique: true,
  where: '"company_id" IS NOT NULL',
})
@Index('stock_counts_company_location_created_idx', [
  'companyId',
  'locationId',
  'createdAt',
])
export class StockCount {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true })
  companyId!: string | null;

  @Column({ type: 'varchar', length: 80 })
  reference!: string;

  @Column({ name: 'location_id', type: 'uuid' })
  locationId!: string;

  @ManyToOne(() => StockLocation, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'location_id' })
  location!: Relation<StockLocation>;

  @Column({ type: 'varchar', length: 16, default: 'DRAFT' })
  status!: StockCountStatus;

  @Column({ type: 'text', nullable: true })
  comment!: string | null;

  @Column({ name: 'created_by_id', type: 'uuid' })
  createdById!: string;

  @Column({ name: 'created_by_membership_id', type: 'uuid', nullable: true })
  createdByMembershipId!: string | null;

  @Column({ name: 'validated_by_id', type: 'uuid', nullable: true })
  validatedById!: string | null;

  @Column({ name: 'validated_by_membership_id', type: 'uuid', nullable: true })
  validatedByMembershipId!: string | null;

  @Column({ name: 'validated_at', type: 'timestamptz', nullable: true })
  validatedAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @OneToMany(() => StockCountItem, (item) => item.count)
  items!: Relation<StockCountItem[]>;
}
