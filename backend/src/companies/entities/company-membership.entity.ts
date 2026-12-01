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
import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { MembershipRole, MembershipStatus } from '../company.enums.js';
import { Company } from './company.entity.js';
import { Role } from '../../rbac/entities/role.entity.js';
import { RoleScope } from '../../rbac/role-scope.enum.js';

@Entity({ name: 'company_memberships' })
@Index(
  'company_memberships_company_user_unique',
  ['companyId', 'userId'],
  { unique: true },
)
@Index('company_memberships_company_id_id_unique', ['companyId', 'id'], {
  unique: true,
})
@Index(
  'company_memberships_company_id_id_user_id_unique',
  ['companyId', 'id', 'userId'],
  { unique: true },
)
@Index('company_memberships_user_id_idx', ['userId'])
export class CompanyMembership {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid' })
  companyId!: string;

  @ManyToOne(() => Company, (company) => company.memberships, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'company_id' })
  company!: Relation<Company>;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ type: 'varchar', length: 20 })
  role!: MembershipRole;

  @Column({ name: 'role_id', type: 'uuid' })
  roleId!: string;

  @Column({
    name: 'role_scope',
    type: 'varchar',
    length: 10,
    default: RoleScope.COMPANY,
  })
  roleScope!: RoleScope;

  @ManyToOne(() => Role, { onDelete: 'RESTRICT' })
  @JoinColumn([
    { name: 'role_id', referencedColumnName: 'id' },
    { name: 'role_scope', referencedColumnName: 'scope' },
  ])
  roleDefinition!: Relation<Role>;

  @Column({ type: 'varchar', length: 20, default: MembershipStatus.PENDING })
  status!: MembershipStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
