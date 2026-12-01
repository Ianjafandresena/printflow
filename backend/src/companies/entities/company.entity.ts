import {
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  Column,
} from 'typeorm';
import { CompanyStatus } from '../company.enums.js';
import { CompanyMembership } from './company-membership.entity.js';

@Entity({ name: 'companies' })
@Index('companies_name_idx', ['name'])
export class Company {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: CompanyStatus.ACTIVE,
  })
  status!: CompanyStatus;

  @Column({ name: 'member_limit', type: 'integer', default: 2 })
  memberLimit!: number;

  @Column({ name: 'logo_data_url', type: 'text', nullable: true, select: false })
  logoDataUrl!: string | null;

  @OneToMany(() => CompanyMembership, (membership) => membership.company)
  memberships!: CompanyMembership[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
