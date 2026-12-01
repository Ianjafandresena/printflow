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

@Entity({ name: 'cash_sessions' })
@Index('cash_sessions_company_id_id_unique', ['companyId', 'id'], {
  unique: true,
})
@Index('cash_sessions_one_open_per_company_unique', ['companyId'], {
  unique: true,
  where: '"closed_at" IS NULL AND "company_id" IS NOT NULL',
})
export class CashSession {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true, select: false })
  companyId!: string | null;

  @Column({ name: 'opened_by_id', type: 'uuid' })
  openedById!: string;

  @Column({
    name: 'opened_by_membership_id',
    type: 'uuid',
    nullable: true,
    select: false,
  })
  openedByMembershipId!: string | null;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'opened_by_id' })
  openedBy!: Relation<User>;

  @Column({ name: 'opening_balance', type: 'numeric', precision: 16, scale: 2 })
  openingBalance!: string;

  @CreateDateColumn({ name: 'opened_at', type: 'timestamptz' })
  openedAt!: Date;

  @Column({ name: 'closed_by_id', type: 'uuid', nullable: true })
  closedById!: string | null;

  @Column({
    name: 'closed_by_membership_id',
    type: 'uuid',
    nullable: true,
    select: false,
  })
  closedByMembershipId!: string | null;

  @ManyToOne(() => User, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({ name: 'closed_by_id' })
  closedBy!: Relation<User> | null;

  @Column({ name: 'closed_at', type: 'timestamptz', nullable: true })
  closedAt!: Date | null;

  @Column({ name: 'expected_balance', type: 'numeric', precision: 16, scale: 2, nullable: true })
  expectedBalance!: string | null;

  @Column({ name: 'counted_balance', type: 'numeric', precision: 16, scale: 2, nullable: true })
  countedBalance!: string | null;

  @Column({ type: 'numeric', precision: 16, scale: 2, nullable: true })
  difference!: string | null;
}
