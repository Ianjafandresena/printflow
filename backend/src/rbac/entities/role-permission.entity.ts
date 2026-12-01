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
import { RoleScope } from '../role-scope.enum.js';
import { Permission } from './permission.entity.js';
import { Role } from './role.entity.js';

@Entity({ name: 'role_permissions' })
@Index(
  'role_permissions_role_permission_unique',
  ['roleId', 'permissionId'],
  { unique: true },
)
export class RolePermission {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'role_id', type: 'uuid' })
  roleId!: string;

  @Column({ name: 'permission_id', type: 'uuid' })
  permissionId!: string;

  @Column({ type: 'varchar', length: 10 })
  scope!: RoleScope;

  @ManyToOne(() => Role, (role) => role.rolePermissions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn([
    { name: 'role_id', referencedColumnName: 'id' },
    { name: 'scope', referencedColumnName: 'scope' },
  ])
  role!: Relation<Role>;

  @ManyToOne(() => Permission, (permission) => permission.rolePermissions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn([
    { name: 'permission_id', referencedColumnName: 'id' },
    { name: 'scope', referencedColumnName: 'scope' },
  ])
  permission!: Relation<Permission>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
