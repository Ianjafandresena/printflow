import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { PlatformAdminAccount } from './platform-admin-account.entity.js';

@Entity({ name: 'platform_admin_sessions' })
@Index('platform_admin_sessions_account_id_idx', ['platformAdminAccountId'])
export class PlatformAdminSession {
  @PrimaryColumn({ type: 'uuid' })
  id!: string;

  @Column({ name: 'platform_admin_account_id', type: 'uuid' })
  platformAdminAccountId!: string;

  @ManyToOne(() => PlatformAdminAccount, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'platform_admin_account_id' })
  platformAdminAccount!: PlatformAdminAccount;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt!: Date;

  @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true })
  revokedAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
