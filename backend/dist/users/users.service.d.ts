import { Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { User } from './entities/user.entity.js';
export declare class UsersService {
    private readonly users;
    constructor(users: Repository<User>);
    findAll(): Promise<User[]>;
    create(input: CreateUserDto, actor: AuthenticatedUser): Promise<User>;
    update(id: string, input: UpdateUserDto, actor: AuthenticatedUser): Promise<User>;
    resetPassword(id: string, newPassword: string): Promise<{
        success: true;
    }>;
}
