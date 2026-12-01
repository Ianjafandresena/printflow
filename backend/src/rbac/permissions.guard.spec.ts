import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host.js';
import { Reflector } from '@nestjs/core';
import { ForbiddenException } from '@nestjs/common';
import { UserRole } from '../users/user-role.enum.js';
import { PermissionCode } from './permission-codes.js';
import { PermissionsGuard } from './permissions.guard.js';

describe('PermissionsGuard', () => {
  function createGuard(permission: string): {
    guard: PermissionsGuard;
    reflector: Reflector;
  } {
    const reflector = new Reflector();
    vi.spyOn(reflector, 'getAllAndOverride').mockReturnValue([permission]);
    return { guard: new PermissionsGuard(reflector), reflector };
  }

  it('uses the active company permission set instead of the legacy global role', () => {
    const { guard } = createGuard(PermissionCode.salesRefund);
    const context = new ExecutionContextHost([
      {
        user: {
          id: 'user-1',
          email: 'user@example.test',
          firstName: 'Test',
          lastName: 'User',
          role: UserRole.ADMIN,
        },
        company: {
          companyId: 'company-1',
          companyName: 'Company',
          membershipId: 'membership-1',
          sessionId: 'session-1',
          userId: 'user-1',
          role: 'EMPLOYEE',
          permissions: [],
        },
      },
    ]);

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });

  it('does not let a company permission set satisfy a platform permission', () => {
    const { guard } = createGuard(PermissionCode.platformQuotaUpdate);
    const context = new ExecutionContextHost([
      {
        company: {
          companyId: 'company-1',
          companyName: 'Company',
          membershipId: 'membership-1',
          sessionId: 'session-1',
          userId: 'user-1',
          role: 'OWNER',
          permissions: [PermissionCode.productsRead],
        },
      },
    ]);

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });

  it('denies a platform session when its database permission set lacks the action', () => {
    const { guard } = createGuard(PermissionCode.platformQuotaUpdate);
    const context = new ExecutionContextHost([
      {
        platformAdmin: {
          platformAdminAccountId: 'platform-account-1',
          userId: 'user-1',
          sessionId: 'session-1',
          roleId: 'role-1',
          roleCode: 'PLATFORM_SUPPORT',
          permissions: [],
        },
        company: {
          companyId: 'company-1',
          companyName: 'Company',
          membershipId: 'membership-1',
          sessionId: 'session-1',
          userId: 'user-1',
          role: 'OWNER',
          permissions: [PermissionCode.platformQuotaUpdate],
        },
      },
    ]);

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });
});
