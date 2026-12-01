import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard.js';

describe('JwtAuthGuard company-context boundary', () => {
  const jwt = { verifyAsync: vi.fn().mockResolvedValue({ sub: 'user-1', ver: 0 }) };
  const auth = {
    getProfile: vi.fn().mockResolvedValue({
      id: 'user-1',
      email: 'owner@example.test',
      firstName: 'Owner',
      lastName: 'Account',
      role: 'EMPLOYEE',
      requiresCompanyContext: true,
    }),
  };
  const config = { get: vi.fn().mockReturnValue('false') };
  const reflector = { getAllAndOverride: vi.fn().mockReturnValue(false) };
  const guard = new JwtAuthGuard(
    jwt as never,
    auth as never,
    config as never,
    reflector as never,
  );
  const request: {
    cookies: Record<string, string>;
    user?: { id: string };
  } = { cookies: { auth_token: 'global-session' } };
  const context = {
    switchToHttp: () => ({ getRequest: () => request }),
    getHandler: () => ({}),
    getClass: () => ({}),
  } as ExecutionContext;

  beforeEach(() => {
    vi.clearAllMocks();
    jwt.verifyAsync.mockResolvedValue({ sub: 'user-1', ver: 0 });
    auth.getProfile.mockResolvedValue({
      id: 'user-1',
      email: 'owner@example.test',
      firstName: 'Owner',
      lastName: 'Account',
      role: 'EMPLOYEE',
      requiresCompanyContext: true,
    });
    config.get.mockReturnValue('false');
    reflector.getAllAndOverride.mockReturnValue(false);
    delete request.user;
  });

  it('rejects SaaS identities from legacy routes while SaaS mode stays disabled', async () => {
    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(request.user).toBeUndefined();
  });

  it('allows the same identity on explicitly marked global-identity routes', async () => {
    reflector.getAllAndOverride.mockReturnValue(true);

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request.user).toMatchObject({ id: 'user-1' });
  });
});
