import type { Relation } from 'typeorm';
import { RoleScope } from '../role-scope.enum.js';
import { RolePermission } from './role-permission.entity.js';
export declare class Role {
    id: string;
    code: string;
    scope: RoleScope;
    displayName: string;
    isPrimaryOwner: boolean;
    rolePermissions: Relation<RolePermission[]>;
    createdAt: Date;
    updatedAt: Date;
}
