var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, } from '@nestjs/common';
import { catchError, concatMap, from, throwError } from 'rxjs';
import { ActivityLogService } from './activity-log.service.js';
let ActivityLogInterceptor = class ActivityLogInterceptor {
    activityLog;
    constructor(activityLog) {
        this.activityLog = activityLog;
    }
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const response = context.switchToHttp().getResponse();
        if (!request.user || !['POST', 'PATCH', 'PUT', 'DELETE'].includes(request.method)) {
            return next.handle();
        }
        const details = {
            actor: request.user,
            method: request.method,
            route: request.path,
        };
        return next.handle().pipe(concatMap((result) => from(this.activityLog.record({
            ...details,
            statusCode: response.statusCode,
            response: result,
        })).pipe(concatMap(() => from(Promise.resolve(result))))), catchError((error) => {
            const statusCode = typeof error === 'object' &&
                error !== null &&
                'getStatus' in error &&
                typeof error.getStatus === 'function'
                ? error.getStatus()
                : 500;
            return from(this.activityLog.record({ ...details, statusCode })).pipe(concatMap(() => throwError(() => error)), catchError((logError) => throwError(() => logError)));
        }));
    }
};
ActivityLogInterceptor = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ActivityLogService])
], ActivityLogInterceptor);
export { ActivityLogInterceptor };
//# sourceMappingURL=activity-log.interceptor.js.map