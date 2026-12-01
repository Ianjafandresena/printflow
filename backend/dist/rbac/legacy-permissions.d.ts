import { UserRole } from '../users/user-role.enum.js';
export declare function getLegacyPermissions(role: UserRole): readonly string[];
export declare function hasPermission(actorRole: UserRole, company: {
    permissions?: readonly string[];
} | undefined, permission: string): boolean;
