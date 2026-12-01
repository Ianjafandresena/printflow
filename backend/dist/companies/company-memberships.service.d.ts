import { DataSource, Repository } from 'typeorm';
import { CompanyRequestContext } from './company-auth.guard.js';
import { MembershipRole, MembershipStatus } from './company.enums.js';
import { CompanyMembership } from './entities/company-membership.entity.js';
import { CreateCompanyMemberDto } from './dto/create-company-member.dto.js';
import { UpdateCompanyMembershipDto } from './dto/update-company-membership.dto.js';
export interface CompanyMemberView {
    id: string;
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
    role: MembershipRole;
    status: MembershipStatus;
    createdAt: Date;
}
export declare class CompanyMembershipsService {
    private readonly dataSource;
    private readonly memberships;
    constructor(dataSource: DataSource, memberships: Repository<CompanyMembership>);
    list(context: CompanyRequestContext): Promise<{
        company: {
            id: string;
            name: string;
        };
        quota: {
            limit: number;
            used: number;
            available: number;
        };
        members: CompanyMemberView[];
    }>;
    create(context: CompanyRequestContext, input: CreateCompanyMemberDto): Promise<{
        member: CompanyMemberView;
        quota: {
            limit: number;
            used: number;
            available: number;
        };
    }>;
    update(context: CompanyRequestContext, membershipId: string, input: UpdateCompanyMembershipDto): Promise<{
        member: CompanyMemberView;
        quota: {
            limit: number;
            used: number;
            available: number;
        };
    }>;
    private assertCanList;
    private assertCanAssignRole;
    private assertCanManageTarget;
    private countBillableInCompany;
    private toMemberView;
}
