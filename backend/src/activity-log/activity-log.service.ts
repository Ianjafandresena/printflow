import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { ActivityLog } from './entities/activity-log.entity.js';

@Injectable()
export class ActivityLogService {
  constructor(
    @InjectRepository(ActivityLog)
    private readonly logs: Repository<ActivityLog>,
  ) {}

  record(input: {
    actor: AuthenticatedUser;
    method: string;
    route: string;
    statusCode: number;
    response?: unknown;
  }): Promise<ActivityLog> {
    const response =
      typeof input.response === 'object' && input.response !== null
        ? (input.response as Record<string, unknown>)
        : {};
    const reference =
      typeof response.reference === 'string' ? response.reference : null;
    const status =
      typeof response.status === 'string'
        ? response.status
        : typeof response.paymentStatus === 'string'
          ? response.paymentStatus
          : null;
    const id = typeof response.id === 'string' ? response.id : null;
    return this.logs.save(
      this.logs.create({
        actorId: input.actor.id,
        method: input.method,
        route: input.route.slice(0, 255),
        statusCode: input.statusCode,
        entityId: id,
        details: { reference, status },
      }),
    );
  }

  findRecent(): Promise<ActivityLog[]> {
    return this.logs.find({
      relations: { actor: true },
      order: { createdAt: 'DESC' },
      take: 500,
    });
  }
}
