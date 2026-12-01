import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { SupplierInvoice } from './supplier-invoice.entity.js';

@Entity({ name: 'supplier_payments' })
export class SupplierPayment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true, select: false })
  companyId!: string | null;

  @Column({ name: 'supplier_invoice_id', type: 'uuid' })
  supplierInvoiceId!: string;

  @ManyToOne(() => SupplierInvoice, (invoice) => invoice.payments, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'supplier_invoice_id' })
  invoice!: Relation<SupplierInvoice>;

  @Column({ type: 'numeric', precision: 16, scale: 2 })
  amount!: string;

  @Column({ name: 'payment_method', type: 'varchar', length: 30 })
  paymentMethod!: string;

  @Column({ name: 'paid_at', type: 'timestamptz' })
  paidAt!: Date;

  @Column({ type: 'varchar', length: 120, nullable: true })
  reference!: string | null;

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
}
