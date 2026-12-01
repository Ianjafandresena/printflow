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
import { CashSession } from './cash-session.entity.js';

export type CashMovementType =
  | 'SALE'
  | 'PRINTING'
  | 'REFUND'
  | 'SUPPLIER_PAYMENT'
  | 'ADJUSTMENT';
export type CashMovementDirection = 'IN' | 'OUT';

@Entity({ name: 'cash_movements' })
@Index('cash_movements_session_created_idx', ['sessionId', 'createdAt'])
@Index('cash_movements_company_session_created_idx', [
  'companyId',
  'sessionId',
  'createdAt',
])
export class CashMovement {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true, select: false })
  companyId!: string | null;

  @Column({ name: 'session_id', type: 'uuid' })
  sessionId!: string;

  @ManyToOne(() => CashSession, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'session_id' })
  session!: Relation<CashSession>;

  @Column({ type: 'varchar', length: 20 })
  type!: CashMovementType;

  @Column({ type: 'varchar', length: 3 })
  direction!: CashMovementDirection;

  @Column({ type: 'numeric', precision: 16, scale: 2 })
  amount!: string;

  @Column({ type: 'varchar', length: 80, nullable: true })
  reference!: string | null;

  @Column({ type: 'text', nullable: true })
  reason!: string | null;

  @Column({ name: 'created_by_id', type: 'uuid' })
  createdById!: string;

  @Column({
    name: 'created_by_membership_id',
    type: 'uuid',
    nullable: true,
    select: false,
  })
  createdByMembershipId!: string | null;

  @Column({
    name: 'source_sale_id',
    type: 'uuid',
    nullable: true,
    select: false,
  })
  sourceSaleId!: string | null;

  @Column({
    name: 'source_supplier_payment_id',
    type: 'uuid',
    nullable: true,
    select: false,
  })
  sourceSupplierPaymentId!: string | null;

  @Column({
    name: 'source_printing_job_id',
    type: 'uuid',
    nullable: true,
    select: false,
  })
  sourcePrintingJobId!: string | null;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'created_by_id' })
  createdBy!: Relation<User>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
