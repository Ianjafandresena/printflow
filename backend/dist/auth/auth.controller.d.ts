import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import type { AuthenticatedRequest, AuthenticatedUser } from './auth.types.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
interface RequestWithCookies extends Request {
    cookies: Record<string, string | undefined>;
}
export declare class AuthController {
    private readonly auth;
    private readonly config;
    constructor(auth: AuthService, config: ConfigService);
    register(input: RegisterDto): Promise<{
        message: string;
    }>;
    forgotPassword(input: ForgotPasswordDto): Promise<{
        message: string;
    }>;
    resetPassword(input: ResetPasswordDto): Promise<{
        success: true;
    }>;
    login(input: LoginDto, response: Response): Promise<{
        user: AuthenticatedUser;
    }>;
    getProfile(request: AuthenticatedRequest): Promise<{
        user: AuthenticatedUser;
    }>;
    changePassword(input: ChangePasswordDto, request: AuthenticatedRequest, response: Response): Promise<{
        success: true;
    }>;
    logout(request: RequestWithCookies, response: Response): Promise<{
        success: true;
    }>;
    private setSessionCookie;
    private cookieOptions;
}
export {};
