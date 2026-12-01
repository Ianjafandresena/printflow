import { CompanyMembership } from './company-membership.entity.js';
export declare class CompanySession {
    id: string;
    membershipId: string;
    membership: CompanyMembership;
    expiresAt: Date;
    revokedAt: Date | null;
    createdAt: Date;
}
