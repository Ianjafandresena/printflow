import type { Relation } from 'typeorm';
import { RoleScope } from '../role-scope.enum.js';
import { Permission } from './permission.entity.js';
import { Role } from './role.entity.js';
export declare class RolePermission {
    id: string;
    roleId: string;
    permissionId: string;
    scope: RoleScope;
    role: Relation<Role>;
    permission: Relation<Permission>;
    createdAt: Date;
}
