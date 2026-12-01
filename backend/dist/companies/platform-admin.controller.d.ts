import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { PlatformAdminService } from './platform-admin.service.js';
import { PlatformAdminRequestContext } from './platform-admin.guard.js';
import { PlatformLoginDto } from './dto/platform-login.dto.js';
import { UpdateCompanyQuotaDto } from './dto/update-company-quota.dto.js';
interface PlatformRequest extends Request {
    platformAdmin?: PlatformAdminRequestContext;
}
export declare class PlatformAdminController {
    private readonly platform;
    private readonly config;
    constructor(platform: PlatformAdminService, config: ConfigService);
    login(input: PlatformLoginDto, request: Request, response: Response): Promise<{
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
        };
    }>;
    getCurrent(request: PlatformRequest): {
        platformAdminAccountId: string;
    };
    logout(request: PlatformRequest, response: Response): Promise<{
        success: true;
    }>;
    listCompanies(): Promise<{
        id: string;
        name: string;
        status: import("./company.enums.js").CompanyStatus;
        memberLimit: number;
        membersUsed: number;
        membersAvailable: number;
    }[]>;
    updateCompanyQuota(companyId: string, input: UpdateCompanyQuotaDto, request: Request): Promise<{
        id: string;
        memberLimit: number;
        membersUsed: number;
        membersAvailable: number;
    }>;
    private assertAllowedOrigin;
    private cookieOptions;
}
export {};
