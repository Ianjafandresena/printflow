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
import { User } from '../../users/entities/user.entity.js';
import { PurchaseOrder } from './purchase-order.entity.js';
import { PurchaseReceiptItem } from './purchase-receipt-item.entity.js';
import { PurchaseReceiptStatus } from '../purchase-receipt-status.enum.js';

@Entity({ name: 'purchase_receipts' })
@Index(
  'purchase_receipts_company_reference_unique',
  ['companyId', 'reference'],
  { unique: true, where: '"company_id" IS NOT NULL' },
)
@Index('purchase_receipts_legacy_reference_unique', ['reference'], {
  unique: true,
  where: '"company_id" IS NULL',
})
export class PurchaseReceipt {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true, select: false })
  companyId!: string | null;

  @Column({ type: 'varchar', length: 40 })
  reference!: string;

  @Column({ name: 'purchase_order_id', type: 'uuid' })
  purchaseOrderId!: string;

  @ManyToOne(() => PurchaseOrder, (order) => order.receipts, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'purchase_order_id' })
  purchaseOrder!: Relation<PurchaseOrder>;

  @Column({ name: 'received_by_id', type: 'uuid' })
  receivedById!: string;

  @Column({
    name: 'received_by_membership_id',
    type: 'uuid',
    nullable: true,
    select: false,
  })
  receivedByMembershipId!: string | null;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'received_by_id' })
  receivedBy!: Relation<User>;

  @Column({ type: 'varchar', length: 20, default: PurchaseReceiptStatus.DRAFT })
  status!: PurchaseReceiptStatus;

  @Column({ name: 'received_at', type: 'timestamptz' })
  receivedAt!: Date;

  @Column({ name: 'delivery_note', type: 'varchar', length: 120, nullable: true })
  deliveryNote!: string | null;

  @Column({ type: 'text', nullable: true })
  observations!: string | null;

  @Column({ name: 'excess_authorized', type: 'boolean', default: false })
  excessAuthorized!: boolean;

  @Column({ name: 'validated_at', type: 'timestamptz', nullable: true })
  validatedAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @OneToMany(() => PurchaseReceiptItem, (item) => item.receipt)
  items!: Relation<PurchaseReceiptItem[]>;
}
