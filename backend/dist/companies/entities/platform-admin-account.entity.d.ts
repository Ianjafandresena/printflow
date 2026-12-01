import { User } from '../../users/entities/user.entity.js';
import { PlatformAdminStatus } from '../company.enums.js';
import { Role } from '../../rbac/entities/role.entity.js';
import { RoleScope } from '../../rbac/role-scope.enum.js';
import type { Relation } from 'typeorm';
export declare class PlatformAdminAccount {
    id: string;
    userId: string;
    user: User;
    roleId: string;
    roleScope: RoleScope;
    roleDefinition: Relation<Role>;
    status: PlatformAdminStatus;
    createdAt: Date;
}
