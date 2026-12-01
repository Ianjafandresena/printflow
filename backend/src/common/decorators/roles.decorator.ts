import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../users/user-role.enum.js';
import { MembershipRole } from '../../companies/company.enums.js';

export const ROLES_KEY = 'allowed-roles';
export const Roles = (...roles: (UserRole | MembershipRole)[]) =>
  SetMetadata(ROLES_KEY, roles);
