import { CompanyOrLegacyAuthGuard } from './company-or-legacy-auth.guard.js';
import type { CompanyAuthGuard } from './company-auth.guard.js';
import type { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { ConfigService } from '@nestjs/config';
import type { ExecutionContext } from '@nestjs/common';

describe('CompanyOrLegacyAuthGuard', () => {
  function createContext(cookies: Record<string, string | undefined>) {
    return {
      switchToHttp: () => ({ getRequest: () => ({ cookies }) }),
    } as ExecutionContext;
  }

  it('uses the company guard when a company session cookie is present', async () => {
    const companyAuth = { canActivate: vi.fn().mockResolvedValue(true) };
    const legacyAuth = { canActivate: vi.fn().mockResolvedValue(true) };
    const guard = new CompanyOrLegacyAuthGuard(
      { get: vi.fn().mockReturnValue(undefined) } as unknown as ConfigService,
      companyAuth as unknown as CompanyAuthGuard,
      legacyAuth as unknown as JwtAuthGuard,
    );

    await expect(
      guard.canActivate(createContext({ company_token: 'company-session' })),
    ).resolves.toBe(true);
    expect(companyAuth.canActivate).toHaveBeenCalledOnce();
    expect(legacyAuth.canActivate).not.toHaveBeenCalled();
  });

  it('keeps legacy authentication when no company session is selected', async () => {
    const companyAuth = { canActivate: vi.fn().mockResolvedValue(true) };
    const legacyAuth = { canActivate: vi.fn().mockResolvedValue(true) };
    const guard = new CompanyOrLegacyAuthGuard(
      { get: vi.fn().mockReturnValue(undefined) } as unknown as ConfigService,
      companyAuth as unknown as CompanyAuthGuard,
      legacyAuth as unknown as JwtAuthGuard,
    );

    await expect(
      guard.canActivate(createContext({ auth_token: 'legacy-session' })),
    ).resolves.toBe(true);
    expect(companyAuth.canActivate).not.toHaveBeenCalled();
    expect(legacyAuth.canActivate).toHaveBeenCalledOnce();
  });

  it('preserves the explicit global company-context mode', async () => {
    const companyAuth = { canActivate: vi.fn().mockResolvedValue(true) };
    const legacyAuth = { canActivate: vi.fn().mockResolvedValue(true) };
    const guard = new CompanyOrLegacyAuthGuard(
      { get: vi.fn().mockReturnValue('true') } as unknown as ConfigService,
      companyAuth as unknown as CompanyAuthGuard,
      legacyAuth as unknown as JwtAuthGuard,
    );

    await expect(guard.canActivate(createContext({}))).resolves.toBe(true);
    expect(companyAuth.canActivate).toHaveBeenCalledOnce();
    expect(legacyAuth.canActivate).not.toHaveBeenCalled();
  });
});
