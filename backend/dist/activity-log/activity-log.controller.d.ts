import { ActivityLogService } from './activity-log.service.js';
import { ActivityLog } from './entities/activity-log.entity.js';
export declare class ActivityLogController {
    private readonly logs;
    constructor(logs: ActivityLogService);
    findRecent(): Promise<ActivityLog[]>;
}
