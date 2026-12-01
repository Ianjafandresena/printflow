import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { Supplier } from '../../suppliers/entities/supplier.entity.js';
import { PurchaseOrderStatus } from '../purchase-order-status.enum.js';
import { PurchaseOrderItem } from './purchase-order-item.entity.js';
import { PurchaseReceipt } from './purchase-receipt.entity.js';
import { SupplierInvoice } from './supplier-invoice.entity.js';

@Entity({ name: 'purchase_orders' })
@Index('purchase_orders_company_reference_unique', ['companyId', 'reference'], {
  unique: true,
  where: '"company_id" IS NOT NULL',
})
@Index('purchase_orders_legacy_reference_unique', ['reference'], {
  unique: true,
  where: '"company_id" IS NULL',
})
export class PurchaseOrder {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true, select: false })
  companyId!: string | null;

  @Column({ type: 'varchar', length: 40 })
  reference!: string;

  @Column({ name: 'supplier_id', type: 'uuid' })
  supplierId!: string;

  @ManyToOne(() => Supplier, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'supplier_id' })
  supplier!: Supplier;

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
  createdBy!: User;

  @Column({ type: 'varchar', length: 20, default: PurchaseOrderStatus.DRAFT })
  status!: PurchaseOrderStatus;

  @Column({ type: 'numeric', precision: 16, scale: 2 })
  total!: string;

  @Column({ name: 'expected_delivery_date', type: 'date', nullable: true })
  expectedDeliveryDate!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => PurchaseOrderItem, (item) => item.order)
  items!: Relation<PurchaseOrderItem[]>;

  @OneToMany(() => PurchaseReceipt, (receipt) => receipt.purchaseOrder)
  receipts!: Relation<PurchaseReceipt[]>;

  @OneToMany(() => SupplierInvoice, (invoice) => invoice.purchaseOrder)
  invoices!: Relation<SupplierInvoice[]>;
}
