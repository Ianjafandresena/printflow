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
import { PaymentMethod } from '../sale-status.enum.js';
import { Sale } from './sale.entity.js';

@Entity({ name: 'sale_refunds' })
@Index('sale_refunds_company_sale_unique', ['companyId', 'saleId'], {
  unique: true,
  where: '"company_id" IS NOT NULL',
})
@Index('sale_refunds_legacy_sale_unique', ['saleId'], {
  unique: true,
  where: '"company_id" IS NULL',
})
export class SaleRefund {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true, select: false })
  companyId!: string | null;

  @Column({ name: 'sale_id', type: 'uuid' })
  saleId!: string;

  @ManyToOne(() => Sale, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'sale_id' })
  sale!: Relation<Sale>;

  @Column({ type: 'numeric', precision: 16, scale: 2 })
  amount!: string;

  @Column({ name: 'payment_method', type: 'varchar', length: 30 })
  paymentMethod!: PaymentMethod;

  @Column({ type: 'text' })
  reason!: string;

  @Column({ name: 'refunded_by_id', type: 'uuid' })
  refundedById!: string;

  @Column({
    name: 'refunded_by_membership_id',
    type: 'uuid',
    nullable: true,
    select: false,
  })
  refundedByMembershipId!: string | null;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'refunded_by_id' })
  refundedBy!: Relation<User>;

  @CreateDateColumn({ name: 'refunded_at', type: 'timestamptz' })
  refundedAt!: Date;
}
