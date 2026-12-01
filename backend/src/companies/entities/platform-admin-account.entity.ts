import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { PlatformAdminStatus } from '../company.enums.js';
import { Role } from '../../rbac/entities/role.entity.js';
import { RoleScope } from '../../rbac/role-scope.enum.js';
import type { Relation } from 'typeorm';

@Entity({ name: 'platform_admin_accounts' })
export class PlatformAdminAccount {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid', unique: true })
  userId!: string;

  @OneToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ name: 'role_id', type: 'uuid' })
  roleId!: string;

  @Column({
    name: 'role_scope',
    type: 'varchar',
    length: 10,
    default: RoleScope.PLATFORM,
  })
  roleScope!: RoleScope;

  @ManyToOne(() => Role, { onDelete: 'RESTRICT' })
  @JoinColumn([
    { name: 'role_id', referencedColumnName: 'id' },
    { name: 'role_scope', referencedColumnName: 'scope' },
  ])
  roleDefinition!: Relation<Role>;

  @Column({
    type: 'varchar',
    length: 20,
    default: PlatformAdminStatus.ACTIVE,
  })
  status!: PlatformAdminStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
