import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';
import {
  RATE_LIMIT_METADATA,
  type RateLimitOptions,
} from './rate-limit.decorator.js';

const DEFAULT_RATE_LIMIT: RateLimitOptions = { limit: 30, ttl: 60_000 };

interface RateLimitBucket {
  count: number;
  expiresAt: number;
}

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly buckets = new Map<string, RateLimitBucket>();
  private nextCleanupAt = 0;

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const options =
      this.reflector.getAllAndOverride<RateLimitOptions>(
        RATE_LIMIT_METADATA,
        [context.getHandler(), context.getClass()],
      ) ?? DEFAULT_RATE_LIMIT;
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const now = Date.now();
    this.cleanupExpiredBuckets(now);
    const route = `${context.getClass().name}:${context.getHandler().name}`;
    const client = request.ip ?? request.socket.remoteAddress ?? 'unknown';
    const key = `${route}:${client}`;
    let bucket = this.buckets.get(key);

    if (!bucket || bucket.expiresAt <= now) {
      bucket = { count: 0, expiresAt: now + options.ttl };
      this.buckets.set(key, bucket);
    }

    if (bucket.count >= options.limit) {
      response.setHeader(
        'Retry-After',
        Math.max(1, Math.ceil((bucket.expiresAt - now) / 1000)),
      );
      throw new HttpException(
        'Too Many Requests',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    bucket.count += 1;
    return true;
  }

  private cleanupExpiredBuckets(now: number): void {
    if (now < this.nextCleanupAt) {
      return;
    }

    for (const [key, bucket] of this.buckets) {
      if (bucket.expiresAt <= now) {
        this.buckets.delete(key);
      }
    }

    this.nextCleanupAt = now + DEFAULT_RATE_LIMIT.ttl;
  }
}
