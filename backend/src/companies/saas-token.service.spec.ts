import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { SaasTokenService } from './saas-token.service.js';

describe('SaasTokenService', () => {
  let tokens: SaasTokenService;
  let jwt: JwtService;
  const identitySecret = 'test-identity-secret-that-is-long-enough-for-jwt';

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        SaasTokenService,
        {
          provide: ConfigService,
          useValue: { getOrThrow: () => identitySecret },
        },
        { provide: JwtService, useValue: new JwtService({}) },
      ],
    }).compile();
    tokens = module.get(SaasTokenService);
    jwt = module.get(JwtService);
  });

  it('uses separate verification keys and audiences for company and platform sessions', async () => {
    const companyToken = await tokens.signCompanySession('user-id', 'company-session-id');
    const platformToken = await tokens.signPlatformSession(
      'user-id',
      'platform-session-id',
    );

    await expect(tokens.verifyCompanySession(companyToken)).resolves.toMatchObject({
      sub: 'user-id',
      sid: 'company-session-id',
    });
    await expect(tokens.verifyPlatformSession(platformToken)).resolves.toMatchObject({
      sub: 'user-id',
      sid: 'platform-session-id',
    });
    await expect(tokens.verifyPlatformSession(companyToken)).rejects.toThrow();
    await expect(tokens.verifyCompanySession(platformToken)).rejects.toThrow();
    await expect(
      jwt.verifyAsync(companyToken, { secret: identitySecret }),
    ).rejects.toThrow();
  });
});
