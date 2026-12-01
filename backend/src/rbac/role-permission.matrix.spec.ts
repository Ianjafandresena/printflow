import { PermissionCode } from './permission-codes.js';
import {
  COMPANY_PERMISSIONS,
  PLATFORM_PERMISSIONS,
  ROLE_SEEDS,
} from './role-permission.matrix.js';
import { RoleScope } from './role-scope.enum.js';

describe('RBAC role permission matrix', () => {
  const role = (code: string) => {
    const seed = ROLE_SEEDS.find((candidate) => candidate.code === code);
    if (!seed) throw new Error(`Missing role seed: ${code}`);
    return seed;
  };

  it('keeps company and platform roles within their matching permission scopes', () => {
    const permissionsByScope = new Map([
      [RoleScope.COMPANY, new Set(COMPANY_PERMISSIONS.map(([code]) => code))],
      [RoleScope.PLATFORM, new Set(PLATFORM_PERMISSIONS.map(([code]) => code))],
    ]);

    for (const seed of ROLE_SEEDS) {
      const available = permissionsByScope.get(seed.scope);
      expect(available).toBeDefined();
      expect(seed.permissions.every((permission) => available?.has(permission))).toBe(
        true,
      );
    }

    expect(ROLE_SEEDS.filter(({ scope }) => scope === RoleScope.PLATFORM)).toHaveLength(3);
    expect(role('OWNER').isPrimaryOwner).toBe(true);
    expect(ROLE_SEEDS.filter(({ isPrimaryOwner }) => isPrimaryOwner)).toHaveLength(1);
  });

  it('limits managers and employees without conflating company and platform administration', () => {
    const managerPermissions = role('MANAGER').permissions;
    expect(managerPermissions).toContain(PermissionCode.procurementReceiptsCreate);
    expect(managerPermissions).not.toContain(PermissionCode.salesRefund);
    expect(managerPermissions).not.toContain(PermissionCode.dashboardFinancialsRead);
    expect(managerPermissions).not.toContain(PermissionCode.memberAssignCompanyAdmin);

    const employeePermissions = role('EMPLOYEE').permissions;
    expect(employeePermissions).toContain(PermissionCode.salesCreate);
    expect(employeePermissions).not.toContain(PermissionCode.productsCostRead);
    expect(employeePermissions).not.toContain(PermissionCode.salesCostsRead);
    expect(employeePermissions).not.toContain(PermissionCode.salesRefund);
    expect(employeePermissions).not.toContain(PermissionCode.membersRead);

    expect(role('COMPANY_ADMIN').permissions).not.toContain(
      PermissionCode.memberAssignCompanyAdmin,
    );
    expect(role('PLATFORM_SUPPORT').permissions).not.toContain(
      PermissionCode.salesRead,
    );
  });
});
