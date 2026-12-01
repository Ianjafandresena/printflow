import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { PrintingJob } from './printing-job.entity.js';

@Entity({ name: 'printing_job_refunds' })
@Index(
  'printing_job_refunds_company_job_unique',
  ['companyId', 'printingJobId'],
  { unique: true, where: '"company_id" IS NOT NULL' },
)
@Index(
  'printing_job_refunds_legacy_job_unique',
  ['printingJobId'],
  { unique: true, where: '"company_id" IS NULL' },
)
export class PrintingRefund {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true, select: false })
  companyId!: string | null;

  @Column({ name: 'printing_job_id', type: 'uuid' })
  printingJobId!: string;

  @ManyToOne(() => PrintingJob, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'printing_job_id' })
  printingJob!: Relation<PrintingJob>;

  @Column({ type: 'numeric', precision: 16, scale: 2 })
  amount!: string;

  @Column({ name: 'payment_method', type: 'varchar', length: 30 })
  paymentMethod!: string;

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
