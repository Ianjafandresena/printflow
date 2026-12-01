import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { CompanyRequestContext } from './company-auth.guard.js';
import { CompanyMembershipsService } from './company-memberships.service.js';
import { CreateCompanyMemberDto } from './dto/create-company-member.dto.js';
import { UpdateCompanyMembershipDto } from './dto/update-company-membership.dto.js';
interface CompanyRequest extends Request {
    company?: CompanyRequestContext;
}
export declare class CompanyMembershipsController {
    private readonly members;
    private readonly config;
    constructor(members: CompanyMembershipsService, config: ConfigService);
    list(request: CompanyRequest): Promise<{
        company: {
            id: string;
            name: string;
        };
        quota: {
            limit: number;
            used: number;
            available: number;
        };
        members: import("./company-memberships.service.js").CompanyMemberView[];
    }>;
    create(input: CreateCompanyMemberDto, request: CompanyRequest): Promise<{
        member: import("./company-memberships.service.js").CompanyMemberView;
        quota: {
            limit: number;
            used: number;
            available: number;
        };
    }>;
    update(membershipId: string, input: UpdateCompanyMembershipDto, request: CompanyRequest): Promise<{
        member: import("./company-memberships.service.js").CompanyMemberView;
        quota: {
            limit: number;
            used: number;
            available: number;
        };
    }>;
    private requireContext;
    private assertAllowedOrigin;
}
export {};
