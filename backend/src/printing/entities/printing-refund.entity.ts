import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { PrintingJob } from './printing-job.entity.js';

@Entity({ name: 'printing_job_refunds' })
@Unique('printing_job_refunds_job_unique', ['printingJobId'])
export class PrintingRefund {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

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

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'refunded_by_id' })
  refundedBy!: Relation<User>;

  @CreateDateColumn({ name: 'refunded_at', type: 'timestamptz' })
  refundedAt!: Date;
}
