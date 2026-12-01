import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Repository } from 'typeorm';
import { CompanySession } from './entities/company-session.entity.js';
import { MembershipRole } from './company.enums.js';
import { SaasTokenService } from './saas-token.service.js';
export interface CompanyRequestContext {
    companyId: string;
    companyName: string;
    membershipId: string;
    sessionId: string;
    userId: string;
    role: MembershipRole;
    roleId?: string;
    permissions?: string[];
    isPrimaryOwner?: boolean;
}
export declare class CompanyAuthGuard implements CanActivate {
    private readonly sessions;
    private readonly tokens;
    constructor(sessions: Repository<CompanySession>, tokens: SaasTokenService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
