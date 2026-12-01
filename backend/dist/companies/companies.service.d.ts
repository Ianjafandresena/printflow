import { DataSource, Repository } from 'typeorm';
import { MembershipRole, MembershipStatus } from './company.enums.js';
import { CompanyMembership } from './entities/company-membership.entity.js';
import { CompanySession } from './entities/company-session.entity.js';
import { SaasTokenService } from './saas-token.service.js';
import type { CompanyRequestContext } from './company-auth.guard.js';
import { UpdateCompanyLogoDto } from './dto/update-company-logo.dto.js';
export interface IssuedCompanySession {
    accessToken: string;
    expiresAt: Date;
    company: {
        id: string;
        name: string;
    };
    membership: {
        id: string;
        role: MembershipRole;
    };
}
export declare class CompaniesService {
    private readonly dataSource;
    private readonly memberships;
    private readonly sessions;
    private readonly tokens;
    constructor(dataSource: DataSource, memberships: Repository<CompanyMembership>, sessions: Repository<CompanySession>, tokens: SaasTokenService);
    createCompany(userId: string, name: string): Promise<{
        id: string;
        name: string;
        role: MembershipRole;
    }>;
    listMemberships(userId: string): Promise<Array<{
        id: string;
        companyId: string;
        companyName: string;
        role: MembershipRole;
        status: MembershipStatus;
    }>>;
    selectCompany(userId: string, membershipId: string): Promise<IssuedCompanySession>;
    getCurrentCompany(context: CompanyRequestContext): Promise<{
        company: {
            id: string;
            name: string;
            logoDataUrl: string | null;
        };
        membership: {
            id: string;
            role: MembershipRole;
        };
    }>;
    updateCompanyLogo(context: CompanyRequestContext, input: UpdateCompanyLogoDto): Promise<{
        logoDataUrl: string;
    }>;
    removeCompanyLogo(context: CompanyRequestContext): Promise<{
        logoDataUrl: null;
    }>;
    revokeCompanySession(sessionId: string): Promise<void>;
    private assertCanManageCompanySettings;
}
