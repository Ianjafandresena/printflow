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
import { StockOperationLine } from './stock-operation-line.entity.js';
import { StockLocation } from './stock-location.entity.js';

export type StockOperationType =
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
  | 'OTHER'
  | 'TRANSFER'
  | 'INVENTORY_ADJUSTMENT'
  | 'OPENING_BALANCE'
  | 'REVERSAL';

export type StockOperationStatus = 'DRAFT' | 'POSTED' | 'CANCELLED' | 'REVERSED';

@Entity({ name: 'stock_operations' })
@Index('stock_operations_company_reference_unique', ['companyId', 'reference'], {
  unique: true,
  where: '"company_id" IS NOT NULL',
})
@Index('stock_operations_legacy_reference_unique', ['reference'], {
  unique: true,
  where: '"company_id" IS NULL',
})
@Index('stock_operations_company_id_id_unique', ['companyId', 'id'], {
  unique: true,
})
@Index(
  'stock_operations_company_idempotency_unique',
  ['companyId', 'idempotencyKey'],
  {
    unique: true,
    where: '"company_id" IS NOT NULL AND "idempotency_key" IS NOT NULL',
  },
)
export class StockOperation {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true })
  companyId!: string | null;

  @Column({ type: 'varchar', length: 80 })
  reference!: string;

  @Column({ type: 'varchar', length: 32 })
  type!: StockOperationType;

  @Column({ type: 'varchar', length: 16, default: 'POSTED' })
  status!: StockOperationStatus;

  @Column({ name: 'idempotency_key', type: 'uuid', nullable: true })
  idempotencyKey!: string | null;

  @Column({ name: 'source_type', type: 'varchar', length: 40, nullable: true })
  sourceType!: string | null;

  @Column({ name: 'source_id', type: 'uuid', nullable: true })
  sourceId!: string | null;

  @Column({ name: 'source_reference', type: 'varchar', length: 80, nullable: true })
  sourceReference!: string | null;

  @Column({ name: 'source_location_id', type: 'uuid', nullable: true })
  sourceLocationId!: string | null;

  @Column({ name: 'destination_location_id', type: 'uuid', nullable: true })
  destinationLocationId!: string | null;

  @Column({ type: 'varchar', length: 160, nullable: true })
  destination!: string | null;

  @Column({ type: 'text', nullable: true })
  reason!: string | null;

  @Column({ type: 'text', nullable: true })
  comment!: string | null;

  @Column({ name: 'created_by_id', type: 'uuid' })
  createdById!: string;

  @Column({ name: 'created_by_membership_id', type: 'uuid', nullable: true })
  createdByMembershipId!: string | null;

  @Column({ name: 'reversed_from_id', type: 'uuid', nullable: true })
  reversedFromId!: string | null;

  @Column({ name: 'location_id', type: 'uuid', nullable: true })
  locationId!: string | null;

  @ManyToOne(() => StockLocation, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'location_id' })
  location!: Relation<StockLocation> | null;

  @Column({ name: 'supplier_id', type: 'uuid', nullable: true })
  supplierId!: string | null;

  @Column({ name: 'purchase_receipt_id', type: 'uuid', nullable: true })
  purchaseReceiptId!: string | null;

  @Column({ name: 'validated_by_id', type: 'uuid', nullable: true })
  validatedById!: string | null;

  @Column({ name: 'validated_by_membership_id', type: 'uuid', nullable: true })
  validatedByMembershipId!: string | null;

  @Column({ name: 'validated_at', type: 'timestamptz', nullable: true })
  validatedAt!: Date | null;

  @Column({ name: 'cancelled_by_id', type: 'uuid', nullable: true })
  cancelledById!: string | null;

  @Column({ name: 'cancelled_by_membership_id', type: 'uuid', nullable: true })
  cancelledByMembershipId!: string | null;

  @Column({ name: 'cancelled_at', type: 'timestamptz', nullable: true })
  cancelledAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @OneToMany(() => StockOperationLine, (line) => line.operation)
  lines!: Relation<StockOperationLine[]>;
}
