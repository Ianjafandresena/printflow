import type { Relation } from 'typeorm';
import { RoleScope } from '../role-scope.enum.js';
import { RolePermission } from './role-permission.entity.js';
export declare class Permission {
    id: string;
    code: string;
    scope: RoleScope;
    description: string;
    rolePermissions: Relation<RolePermission[]>;
    createdAt: Date;
}
