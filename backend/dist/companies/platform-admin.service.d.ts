import { DataSource, Repository } from 'typeorm';
import { CompanyStatus } from './company.enums.js';
import { PlatformAdminAccount } from './entities/platform-admin-account.entity.js';
import { PlatformAdminSession } from './entities/platform-admin-session.entity.js';
import { SaasTokenService } from './saas-token.service.js';
import { UpdateCompanyQuotaDto } from './dto/update-company-quota.dto.js';
export declare class PlatformAdminService {
    private readonly dataSource;
    private readonly accounts;
    private readonly sessions;
    private readonly tokens;
    constructor(dataSource: DataSource, accounts: Repository<PlatformAdminAccount>, sessions: Repository<PlatformAdminSession>, tokens: SaasTokenService);
    login(input: {
        email: string;
        password: string;
    }): Promise<{
        accessToken: string;
        expiresAt: Date;
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
        };
    }>;
    logout(sessionId: string): Promise<void>;
    listCompanies(): Promise<Array<{
        id: string;
        name: string;
        status: CompanyStatus;
        memberLimit: number;
        membersUsed: number;
        membersAvailable: number;
    }>>;
    updateCompanyQuota(companyId: string, input: UpdateCompanyQuotaDto): Promise<{
        id: string;
        memberLimit: number;
        membersUsed: number;
        membersAvailable: number;
    }>;
}
