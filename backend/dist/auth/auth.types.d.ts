import type { Request } from 'express';
import type { UserRole } from '../users/user-role.enum.js';
export interface AuthenticatedUser {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    avatarDataUrl?: string | null;
    role: UserRole;
    requiresCompanyContext?: boolean;
}
export interface AuthenticatedRequest extends Request {
    user: AuthenticatedUser;
}
export interface AuthSession {
    user: AuthenticatedUser;
    accessToken: string;
}
