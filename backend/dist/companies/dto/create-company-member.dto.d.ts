import { MembershipRole } from '../company.enums.js';
export declare class CreateCompanyMemberDto {
    firstName: string;
    lastName: string;
    email: string;
    password?: string;
    role: MembershipRole;
}
