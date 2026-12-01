import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { UserRole } from '../users/user-role.enum.js';
import { ActivityLogService } from './activity-log.service.js';
import { ActivityLog } from './entities/activity-log.entity.js';

@Controller('activity-logs')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class ActivityLogController {
  constructor(private readonly logs: ActivityLogService) {}

  @Get()
  findRecent(): Promise<ActivityLog[]> {
    return this.logs.findRecent();
  }
}
