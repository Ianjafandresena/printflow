import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { PrintingRate } from './printing-rate.entity.js';
import { PaymentMethod } from '../../sales/sale-status.enum.js';
import { PrintingJobStatus } from '../printing-status.enum.js';

@Entity({ name: 'printing_jobs' })
@Index('printing_jobs_company_id_id_unique', ['companyId', 'id'], {
  unique: true,
})
@Index('printing_jobs_company_created_idx', ['companyId', 'createdAt'])
@Index(
  'printing_jobs_company_reference_unique',
  ['companyId', 'reference'],
  { unique: true, where: '"company_id" IS NOT NULL' },
)
@Index(
  'printing_jobs_legacy_reference_unique',
  ['reference'],
  { unique: true, where: '"company_id" IS NULL' },
)
@Index(
  'printing_jobs_company_idempotency_key_unique',
  ['companyId', 'idempotencyKey'],
  {
    unique: true,
    where: '"company_id" IS NOT NULL AND "idempotency_key" IS NOT NULL',
  },
)
@Index(
  'printing_jobs_legacy_idempotency_key_unique',
  ['idempotencyKey'],
  {
    unique: true,
    where: '"company_id" IS NULL AND "idempotency_key" IS NOT NULL',
  },
)
export class PrintingJob {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true, select: false })
  companyId!: string | null;

  @Column({ type: 'varchar', length: 40 })
  reference!: string;

  @Column({ type: 'varchar', length: 160 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ name: 'customer_name', type: 'varchar', length: 160, nullable: true })
  customerName!: string | null;

  @Column({ name: 'employee_id', type: 'uuid' })
  employeeId!: string;

  @Column({
    name: 'employee_membership_id',
    type: 'uuid',
    nullable: true,
    select: false,
  })
  employeeMembershipId!: string | null;

  @Column({ name: 'idempotency_key', type: 'uuid', nullable: true })
  idempotencyKey!: string | null;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'employee_id' })
  employee!: User;

  @Column({ name: 'rate_id', type: 'uuid', nullable: true })
  rateId!: string | null;

  @ManyToOne(() => PrintingRate, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'rate_id' })
  rate!: PrintingRate | null;

  @Column({ name: 'page_count', type: 'integer', default: 1 })
  pageCount!: number;

  @Column({ type: 'integer', default: 1 })
  copies!: number;

  @Column({ name: 'payment_method', type: 'varchar', length: 30, default: PaymentMethod.CASH })
  paymentMethod!: PaymentMethod;

  @Column({ name: 'payment_status', type: 'varchar', length: 20, default: 'PAID' })
  paymentStatus!: 'PAID' | 'PENDING';

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  price!: string;

  @Column({ type: 'varchar', length: 20, default: PrintingJobStatus.PENDING })
  status!: PrintingJobStatus;

  @Column({ name: 'due_date', type: 'date', nullable: true })
  dueDate!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
