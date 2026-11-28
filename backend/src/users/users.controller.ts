import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type {
  AuthenticatedRequest,
  AuthenticatedUser,
} from '../auth/auth.types.js';
import { UserRole } from './user-role.enum.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UsersService } from './users.service.js';
import { User } from './entities/user.entity.js';
import { ResetUserPasswordDto } from './dto/reset-user-password.dto.js';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.MANAGER)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  findAll(): Promise<User[]> {
    return this.users.findAll();
  }

  @Post()
  async create(
    @Body() input: CreateUserDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<{ user: AuthenticatedUser }> {
    const user = await this.users.create(input, request.user);
    return { user: this.toAuthenticatedUser(user) };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdateUserDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<{ user: AuthenticatedUser }> {
    const user = await this.users.update(id, input, request.user);
    return { user: this.toAuthenticatedUser(user) };
  }

  @Patch(':id/password')
  @Roles(UserRole.ADMIN)
  resetPassword(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: ResetUserPasswordDto,
  ): Promise<{ success: true }> {
    return this.users.resetPassword(id, input.newPassword);
  }

  private toAuthenticatedUser(user: User): AuthenticatedUser {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      avatarDataUrl: user.avatarDataUrl,
      role: user.role,
    };
  }
}
