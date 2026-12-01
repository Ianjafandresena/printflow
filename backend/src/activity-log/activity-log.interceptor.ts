import {
  CallHandler,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import type { NestInterceptor } from '@nestjs/common';
import type { Request, Response } from 'express';
import { catchError, concatMap, from, throwError } from 'rxjs';
import type { Observable } from 'rxjs';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { ActivityLogService } from './activity-log.service.js';

interface ActivityRequest extends Request {
  user?: AuthenticatedUser;
}

@Injectable()
export class ActivityLogInterceptor implements NestInterceptor {
  constructor(private readonly activityLog: ActivityLogService) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    const request = context.switchToHttp().getRequest<ActivityRequest>();
    const response = context.switchToHttp().getResponse<Response>();
    if (!request.user || !['POST', 'PATCH', 'PUT', 'DELETE'].includes(request.method)) {
      return next.handle();
    }

    const details = {
      actor: request.user,
      method: request.method,
      route: request.path,
    };
    return next.handle().pipe(
      concatMap((result: unknown) =>
        from(
          this.activityLog.record({
            ...details,
            statusCode: response.statusCode,
            response: result,
          }),
        ).pipe(concatMap(() => from(Promise.resolve(result)))),
      ),
      catchError((error: unknown) => {
        const statusCode =
          typeof error === 'object' &&
          error !== null &&
          'getStatus' in error &&
          typeof error.getStatus === 'function'
            ? error.getStatus()
            : 500;
        return from(
          this.activityLog.record({ ...details, statusCode }),
        ).pipe(
          concatMap(() => throwError(() => error)),
          catchError((logError: unknown) => throwError(() => logError)),
        );
      }),
    );
  }
}
