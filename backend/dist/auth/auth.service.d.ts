import { JwtService } from '@nestjs/jwt';
import { DataSource, Repository } from 'typeorm';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { AuthSession, AuthenticatedUser } from './auth.types.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { User } from '../users/entities/user.entity.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { PasswordResetMailerService } from './password-reset-mailer.service.js';
export declare class AuthService {
    private readonly users;
    private readonly jwt;
    private readonly passwordResetMailer;
    private readonly dataSource;
    private readonly logger;
    constructor(users: Repository<User>, jwt: JwtService, passwordResetMailer: PasswordResetMailerService, dataSource: DataSource);
    register(input: RegisterDto): Promise<{
        message: string;
    }>;
    login(input: LoginDto): Promise<AuthSession>;
    requestPasswordReset(email: string): Promise<{
        message: string;
    }>;
    resetPassword(input: ResetPasswordDto): Promise<{
        success: true;
    }>;
    getProfile(userId: string, expectedAuthVersion?: number): Promise<AuthenticatedUser>;
    logout(accessToken?: string): Promise<void>;
    changePassword(userId: string, input: ChangePasswordDto): Promise<AuthSession>;
    private createSession;
    private toAuthenticatedUser;
}
