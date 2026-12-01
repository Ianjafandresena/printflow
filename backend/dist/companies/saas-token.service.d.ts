import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
export interface CompanyTokenPayload {
    sub: string;
    sid: string;
}
export interface PlatformTokenPayload {
    sub: string;
    sid: string;
}
export declare class SaasTokenService {
    private readonly config;
    private readonly jwt;
    private readonly issuer;
    constructor(config: ConfigService, jwt: JwtService);
    signCompanySession(userId: string, sessionId: string): Promise<string>;
    verifyCompanySession(token: string): Promise<CompanyTokenPayload>;
    signPlatformSession(userId: string, sessionId: string): Promise<string>;
    verifyPlatformSession(token: string): Promise<PlatformTokenPayload>;
    private secretFor;
}
