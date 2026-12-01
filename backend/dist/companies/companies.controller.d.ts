import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { CompanyRequestContext } from './company-auth.guard.js';
import { CompaniesService } from './companies.service.js';
import { CreateCompanyDto } from './dto/create-company.dto.js';
import { SelectCompanyDto } from './dto/select-company.dto.js';
import { UpdateCompanyLogoDto } from './dto/update-company-logo.dto.js';
interface RequestWithCompany extends Request {
    company?: CompanyRequestContext;
}
export declare class CompaniesController {
    private readonly companies;
    private readonly config;
    constructor(companies: CompaniesService, config: ConfigService);
    createCompany(input: CreateCompanyDto, request: AuthenticatedRequest): ReturnType<CompaniesService['createCompany']>;
    listMemberships(request: AuthenticatedRequest): Promise<{
        memberships: Awaited<ReturnType<CompaniesService['listMemberships']>>;
    }>;
    selectCompany(input: SelectCompanyDto, request: AuthenticatedRequest, response: Response): Promise<{
        company: IssuedCompanyResponse['company'];
        membership: IssuedCompanyResponse['membership'];
        expiresAt: Date;
    }>;
    getCurrentCompany(request: RequestWithCompany): ReturnType<CompaniesService['getCurrentCompany']>;
    updateCurrentCompanyLogo(input: UpdateCompanyLogoDto, request: RequestWithCompany): Promise<{
        logoDataUrl: string;
    }>;
    removeCurrentCompanyLogo(request: RequestWithCompany): Promise<{
        logoDataUrl: null;
    }>;
    logoutCompany(request: RequestWithCompany, response: Response): Promise<{
        success: true;
    }>;
    private assertAllowedOrigin;
}
type IssuedCompanyResponse = Awaited<ReturnType<CompaniesService['selectCompany']>>;
export {};
