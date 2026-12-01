import { UserRole } from '../user-role.enum.js';
export declare class CreateUserDto {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    avatarDataUrl?: string;
    role?: UserRole;
}
