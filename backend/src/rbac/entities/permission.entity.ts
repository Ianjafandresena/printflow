import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { RoleScope } from '../role-scope.enum.js';
import { RolePermission } from './role-permission.entity.js';

@Entity({ name: 'permissions' })
@Index('permissions_code_unique', ['code'], { unique: true })
@Index('permissions_id_scope_unique', ['id', 'scope'], { unique: true })
export class Permission {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 100 })
  code!: string;

  @Column({ type: 'varchar', length: 10 })
  scope!: RoleScope;

  @Column({ type: 'varchar', length: 180 })
  description!: string;

  @OneToMany(
    () => RolePermission,
    (rolePermission) => rolePermission.permission,
  )
  rolePermissions!: Relation<RolePermission[]>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
