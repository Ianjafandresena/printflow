import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { UserRole } from '../users/user-role.enum.js';
import { UpdateStoreSettingsDto } from './dto/update-store-settings.dto.js';
import { StoreSettingsService } from './store-settings.service.js';

@Controller('store-settings')
export class StoreSettingsController {
  constructor(private readonly settings: StoreSettingsService) {}

  @Get('logo')
  getLogo(): Promise<{ logoDataUrl: string | null }> {
    return this.settings.getLogo();
  }

  @Patch('logo')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  updateLogo(
    @Body() input: UpdateStoreSettingsDto,
  ): Promise<{ logoDataUrl: string }> {
    return this.settings.updateLogo(input);
  }

  @Delete('logo')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  removeLogo(): Promise<{ logoDataUrl: null }> {
    return this.settings.removeLogo();
  }
}
