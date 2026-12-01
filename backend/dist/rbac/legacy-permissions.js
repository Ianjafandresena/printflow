import { UserRole } from '../users/user-role.enum.js';
import { PermissionCode } from './permission-codes.js';
import { ROLE_SEEDS } from './role-permission.matrix.js';
const companyRolePermissions = new Map(ROLE_SEEDS.filter(({ scope }) => scope === 'COMPANY').map(({ code, permissions }) => [
    code,
    permissions,
]));
const legacyPermissions = new Map([
    [
        UserRole.ADMIN,
        [
            ...(companyRolePermissions.get('OWNER') ?? []),
            PermissionCode.cashReportRead,
        ],
    ],
    [UserRole.MANAGER, companyRolePermissions.get('MANAGER') ?? []],
    [UserRole.EMPLOYEE, companyRolePermissions.get('EMPLOYEE') ?? []],
]);
export function getLegacyPermissions(role) {
    return legacyPermissions.get(role) ?? [];
}
export function hasPermission(actorRole, company, permission) {
    const permissions = company
        ? company.permissions ?? []
        : getLegacyPermissions(actorRole);
    return permissions.includes(permission);
}
//# sourceMappingURL=legacy-permissions.js.map