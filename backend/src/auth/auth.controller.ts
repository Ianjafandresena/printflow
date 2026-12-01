import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import type {
  AuthenticatedRequest,
  AuthenticatedUser,
} from './auth.types.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { GlobalIdentityRoute } from '../common/decorators/global-identity-route.decorator.js';

const COOKIE_NAME = 'auth_token';
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

interface RequestWithCookies extends Request {
  cookies: Record<string, string | undefined>;
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  @Post('register')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async register(
    @Body() input: RegisterDto,
  ): Promise<{ message: string }> {
    return this.auth.register(input);
  }

  @Post('forgot-password')
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  forgotPassword(
    @Body() input: ForgotPasswordDto,
  ): Promise<{ message: string }> {
    return this.auth.requestPasswordReset(input.email);
  }

  @Post('reset-password')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  resetPassword(
    @Body() input: ResetPasswordDto,
  ): Promise<{ success: true }> {
    return this.auth.resetPassword(input);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async login(
    @Body() input: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ user: AuthenticatedUser }> {
    const session = await this.auth.login(input);
    this.setSessionCookie(response, session.accessToken);
    return { user: session.user };
  }

  @Get('me')
  @GlobalIdentityRoute()
  @UseGuards(JwtAuthGuard)
  async getProfile(
    @Req() request: AuthenticatedRequest,
  ): Promise<{ user: AuthenticatedUser }> {
    return { user: await this.auth.getProfile(request.user.id) };
  }

  @Patch('password')
  @GlobalIdentityRoute()
  @UseGuards(JwtAuthGuard)
  async changePassword(
    @Body() input: ChangePasswordDto,
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ success: true }> {
    const session = await this.auth.changePassword(request.user.id, input);
    this.setSessionCookie(response, session.accessToken);
    return { success: true };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(
    @Req() request: RequestWithCookies,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ success: true }> {
    await this.auth.logout(request.cookies?.[COOKIE_NAME]);
    response.clearCookie(COOKIE_NAME, this.cookieOptions());
    return { success: true };
  }

  private setSessionCookie(response: Response, token: string): void {
    response.cookie(COOKIE_NAME, token, {
      ...this.cookieOptions(),
      maxAge: SESSION_DURATION_MS,
    });
  }

  private cookieOptions(): {
    httpOnly: true;
    secure: boolean;
    sameSite: 'lax';
    path: '/';
  } {
    return {
      httpOnly: true,
      secure: this.config.get('NODE_ENV') === 'production',
      sameSite: 'lax',
      path: '/',
    };
  }
}
