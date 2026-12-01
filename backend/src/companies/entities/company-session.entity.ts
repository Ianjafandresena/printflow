import {
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  Column,
} from 'typeorm';
import { CompanyMembership } from './company-membership.entity.js';

@Entity({ name: 'company_sessions' })
@Index('company_sessions_membership_id_idx', ['membershipId'])
export class CompanySession {
  @PrimaryColumn({ type: 'uuid' })
  id!: string;

  @Column({ name: 'membership_id', type: 'uuid' })
  membershipId!: string;

  @ManyToOne(() => CompanyMembership, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'membership_id' })
  membership!: CompanyMembership;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt!: Date;

  @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true })
  revokedAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
