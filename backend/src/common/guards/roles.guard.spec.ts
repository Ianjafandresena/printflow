import { Test, TestingModule } from '@nestjs/testing';
import { Reflector } from '@nestjs/core';
import type { ExecutionContext } from '@nestjs/common';
import { MembershipRole } from '../../companies/company.enums.js';
import { UserRole } from '../../users/user-role.enum.js';
import { RolesGuard } from './roles.guard.js';

describe('RolesGuard', () => {
  let guard: RolesGuard;
  const reflector = { getAllAndOverride: vi.fn() };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolesGuard,
        { provide: Reflector, useValue: reflector },
      ],
    }).compile();
    guard = module.get(RolesGuard);
  });

  function makeContext(
    membershipRole: MembershipRole,
    userRole: UserRole,
  ): ExecutionContext {
    const handler = vi.fn();
    return {
      getHandler: () => handler,
      getClass: () => class TestController {},
      switchToHttp: () => ({
        getRequest: () => ({
          user: { role: userRole },
          company: { role: membershipRole },
        }),
      }),
    } as unknown as ExecutionContext;
  }

  it.each([
    [MembershipRole.OWNER, UserRole.ADMIN],
    [MembershipRole.COMPANY_ADMIN, UserRole.ADMIN],
  ])('allows %s through existing ADMIN-protected routes', (membershipRole, userRole) => {
    reflector.getAllAndOverride.mockReturnValue([UserRole.ADMIN]);

    expect(guard.canActivate(makeContext(membershipRole, userRole))).toBe(true);
  });

  it('does not grant ADMIN routes to employees', () => {
    reflector.getAllAndOverride.mockReturnValue([UserRole.ADMIN]);

    expect(
      guard.canActivate(
        makeContext(MembershipRole.EMPLOYEE, UserRole.EMPLOYEE),
      ),
    ).toBe(false);
  });

  it('continues to accept the exact membership role when declared', () => {
    reflector.getAllAndOverride.mockReturnValue([MembershipRole.OWNER]);

    expect(
      guard.canActivate(makeContext(MembershipRole.OWNER, UserRole.ADMIN)),
    ).toBe(true);
  });
});
