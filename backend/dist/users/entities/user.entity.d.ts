import { UserRole } from '../user-role.enum.js';
export declare class User {
    id: string;
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    avatarDataUrl: string | null;
    passwordResetTokenHash: string | null;
    passwordResetExpiresAt: Date | null;
    authVersion: number;
    role: UserRole;
    isActive: boolean;
    isApproved: boolean;
    requiresCompanyContext: boolean;
    termsAcceptedAt: Date | null;
    createdAt: Date;
}
