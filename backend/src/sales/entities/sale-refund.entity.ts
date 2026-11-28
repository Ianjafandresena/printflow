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
import { PaymentMethod } from '../sale-status.enum.js';
import { Sale } from './sale.entity.js';

@Entity({ name: 'sale_refunds' })
export class SaleRefund {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'sale_id', type: 'uuid', unique: true })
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

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'refunded_by_id' })
  refundedBy!: Relation<User>;

  @CreateDateColumn({ name: 'refunded_at', type: 'timestamptz' })
  refundedAt!: Date;
}
