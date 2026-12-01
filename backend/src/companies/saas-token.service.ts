import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHmac } from 'node:crypto';

export interface CompanyTokenPayload {
  sub: string;
  sid: string;
}

export interface PlatformTokenPayload {
  sub: string;
  sid: string;
}

@Injectable()
export class SaasTokenService {
  private readonly issuer = 'printflow';

  constructor(
    private readonly config: ConfigService,
    private readonly jwt: JwtService,
  ) {}

  signCompanySession(userId: string, sessionId: string): Promise<string> {
    return this.jwt.signAsync(
      { sub: userId, sid: sessionId },
      {
        secret: this.secretFor('company-session-v1'),
        issuer: this.issuer,
        audience: 'printflow-company',
        expiresIn: '8h',
      },
    );
  }

  verifyCompanySession(token: string): Promise<CompanyTokenPayload> {
    return this.jwt.verifyAsync<CompanyTokenPayload>(token, {
      secret: this.secretFor('company-session-v1'),
      issuer: this.issuer,
      audience: 'printflow-company',
    });
  }

  signPlatformSession(userId: string, sessionId: string): Promise<string> {
    return this.jwt.signAsync(
      { sub: userId, sid: sessionId },
      {
        secret: this.secretFor('platform-session-v1'),
        issuer: this.issuer,
        audience: 'printflow-platform',
        expiresIn: '8h',
      },
    );
  }

  verifyPlatformSession(token: string): Promise<PlatformTokenPayload> {
    return this.jwt.verifyAsync<PlatformTokenPayload>(token, {
      secret: this.secretFor('platform-session-v1'),
      issuer: this.issuer,
      audience: 'printflow-platform',
    });
  }

  private secretFor(purpose: string): string {
    return createHmac('sha256', this.config.getOrThrow<string>('JWT_SECRET'))
      .update(`printflow:${purpose}`)
      .digest('hex');
  }
}
