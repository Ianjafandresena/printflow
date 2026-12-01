import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import type { PlatformAdminRequestContext } from '../companies/platform-admin.guard.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { getLegacyPermissions } from './legacy-permissions.js';
import { REQUIRED_PERMISSIONS_KEY } from './require-permissions.decorator.js';

interface RequestWithPermissions extends Request {
  user?: AuthenticatedUser;
  company?: CompanyRequestContext;
  platformAdmin?: PlatformAdminRequestContext;
}

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string[]>(
      REQUIRED_PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!required?.length) return true;

    const request = context.switchToHttp().getRequest<RequestWithPermissions>();
    let granted: readonly string[];
    if (request.platformAdmin) {
      granted = request.platformAdmin.permissions ?? [];
    } else if (request.company) {
      granted = request.company.permissions ?? [];
    } else if (request.user) {
      granted = getLegacyPermissions(request.user.role);
    } else {
      throw new ForbiddenException('Permissions non disponibles.');
    }

    if (!required.every((permission) => granted.includes(permission))) {
      throw new ForbiddenException('Permission insuffisante.');
    }
    return true;
  }
}
