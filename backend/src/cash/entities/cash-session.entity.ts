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

@Entity({ name: 'cash_sessions' })
export class CashSession {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'opened_by_id', type: 'uuid' })
  openedById!: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'opened_by_id' })
  openedBy!: Relation<User>;

  @Column({ name: 'opening_balance', type: 'numeric', precision: 16, scale: 2 })
  openingBalance!: string;

  @CreateDateColumn({ name: 'opened_at', type: 'timestamptz' })
  openedAt!: Date;

  @Column({ name: 'closed_by_id', type: 'uuid', nullable: true })
  closedById!: string | null;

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
