import { PlatformAdminAccount } from './platform-admin-account.entity.js';
export declare class PlatformAdminSession {
    id: string;
    platformAdminAccountId: string;
    platformAdminAccount: PlatformAdminAccount;
    expiresAt: Date;
    revokedAt: Date | null;
    createdAt: Date;
}
