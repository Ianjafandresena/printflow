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
import { SupplierInvoiceStatus } from '../supplier-invoice-status.enum.js';
import { PurchaseOrder } from './purchase-order.entity.js';
import { SupplierPayment } from './supplier-payment.entity.js';

@Entity({ name: 'supplier_invoices' })
@Index(
  'supplier_invoices_company_number_unique',
  ['companyId', 'supplierId', 'invoiceNumber'],
  { unique: true, where: '"company_id" IS NOT NULL' },
)
@Index('supplier_invoices_legacy_number_unique', ['supplierId', 'invoiceNumber'], {
  unique: true,
  where: '"company_id" IS NULL',
})
export class SupplierInvoice {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true, select: false })
  companyId!: string | null;

  @Column({ name: 'purchase_order_id', type: 'uuid' })
  purchaseOrderId!: string;

  @ManyToOne(() => PurchaseOrder, (order) => order.invoices, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'purchase_order_id' })
  purchaseOrder!: Relation<PurchaseOrder>;

  @Column({ name: 'supplier_id', type: 'uuid' })
  supplierId!: string;

  @Column({ name: 'invoice_number', type: 'varchar', length: 100 })
  invoiceNumber!: string;

  @Column({ type: 'numeric', precision: 16, scale: 2 })
  total!: string;

  @Column({ type: 'varchar', length: 20, default: SupplierInvoiceStatus.TO_VERIFY })
  status!: SupplierInvoiceStatus;

  @Column({ name: 'invoice_date', type: 'date', nullable: true })
  invoiceDate!: string | null;

  @Column({ name: 'due_date', type: 'date', nullable: true })
  dueDate!: string | null;

  @Column({ type: 'text', nullable: true })
  observations!: string | null;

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

  @OneToMany(() => SupplierPayment, (payment) => payment.invoice)
  payments!: Relation<SupplierPayment[]>;
}
