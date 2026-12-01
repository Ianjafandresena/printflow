import { UserRole } from '../../users/user-role.enum.js';
import { MembershipRole } from '../../companies/company.enums.js';
export declare const ROLES_KEY = "allowed-roles";
export declare const Roles: (...roles: (UserRole | MembershipRole)[]) => import("@nestjs/common").CustomDecorator<string>;
