import { CallHandler, ExecutionContext } from '@nestjs/common';
import type { NestInterceptor } from '@nestjs/common';
import type { Observable } from 'rxjs';
import { ActivityLogService } from './activity-log.service.js';
export declare class ActivityLogInterceptor implements NestInterceptor {
    private readonly activityLog;
    constructor(activityLog: ActivityLogService);
    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown>;
}
