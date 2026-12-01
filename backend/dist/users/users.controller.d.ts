import type { AuthenticatedRequest, AuthenticatedUser } from '../auth/auth.types.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UsersService } from './users.service.js';
import { User } from './entities/user.entity.js';
import { ResetUserPasswordDto } from './dto/reset-user-password.dto.js';
export declare class UsersController {
    private readonly users;
    constructor(users: UsersService);
    findAll(): Promise<User[]>;
    create(input: CreateUserDto, request: AuthenticatedRequest): Promise<{
        user: AuthenticatedUser;
    }>;
    update(id: string, input: UpdateUserDto, request: AuthenticatedRequest): Promise<{
        user: AuthenticatedUser;
    }>;
    resetPassword(id: string, input: ResetUserPasswordDto): Promise<{
        success: true;
    }>;
    private toAuthenticatedUser;
}
