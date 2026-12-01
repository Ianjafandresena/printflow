import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { MembershipRole, MembershipStatus } from '../company.enums.js';
import { Company } from './company.entity.js';
import { Role } from '../../rbac/entities/role.entity.js';
import { RoleScope } from '../../rbac/role-scope.enum.js';
export declare class CompanyMembership {
    id: string;
    companyId: string;
    company: Relation<Company>;
    userId: string;
    user: User;
    role: MembershipRole;
    roleId: string;
    roleScope: RoleScope;
    roleDefinition: Relation<Role>;
    status: MembershipStatus;
    createdAt: Date;
    updatedAt: Date;
}
