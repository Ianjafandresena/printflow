import { Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { ActivityLog } from './entities/activity-log.entity.js';
export declare class ActivityLogService {
    private readonly logs;
    constructor(logs: Repository<ActivityLog>);
    record(input: {
        actor: AuthenticatedUser;
        method: string;
        route: string;
        statusCode: number;
        response?: unknown;
    }): Promise<ActivityLog>;
    findRecent(): Promise<ActivityLog[]>;
}
