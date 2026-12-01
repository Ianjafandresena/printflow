import { CompanyStatus } from '../company.enums.js';
import { CompanyMembership } from './company-membership.entity.js';
export declare class Company {
    id: string;
    name: string;
    status: CompanyStatus;
    memberLimit: number;
    logoDataUrl: string | null;
    memberships: CompanyMembership[];
    createdAt: Date;
    updatedAt: Date;
}
