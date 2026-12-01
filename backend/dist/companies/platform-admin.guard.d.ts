import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Repository } from 'typeorm';
import { PlatformAdminSession } from './entities/platform-admin-session.entity.js';
import { SaasTokenService } from './saas-token.service.js';
export interface PlatformAdminRequestContext {
    platformAdminAccountId: string;
    userId: string;
    sessionId: string;
    roleId: string;
    roleCode: string;
    permissions: string[];
}
export declare class PlatformAdminGuard implements CanActivate {
    private readonly sessions;
    private readonly tokens;
    constructor(sessions: Repository<PlatformAdminSession>, tokens: SaasTokenService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
