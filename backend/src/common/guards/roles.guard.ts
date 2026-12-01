import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedRequest } from '../../auth/auth.types.js';
import { ROLES_KEY } from '../decorators/roles.decorator.js';
import { UserRole } from '../../users/user-role.enum.js';
import { MembershipRole } from '../../companies/company.enums.js';

interface RequestWithCompanyRole extends AuthenticatedRequest {
  company?: { role: MembershipRole };
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<
      Array<UserRole | MembershipRole>
    >(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles?.length) return true;

    const request = context
      .switchToHttp()
      .getRequest<RequestWithCompanyRole>();
    return (
      roles.includes(request.user.role) ||
      (request.company !== undefined && roles.includes(request.company.role))
    );
  }
}
