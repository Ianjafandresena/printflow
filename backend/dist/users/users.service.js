var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { QueryFailedError, Repository } from 'typeorm';
import { User } from './entities/user.entity.js';
import { UserRole } from './user-role.enum.js';
let UsersService = class UsersService {
    users;
    constructor(users) {
        this.users = users;
    }
    async findAll() {
        return this.users.find({ order: { createdAt: 'DESC' } });
    }
    async create(input, actor) {
        const role = input.role ?? UserRole.EMPLOYEE;
        if (actor.role === UserRole.MANAGER && role !== UserRole.EMPLOYEE) {
            throw new ForbiddenException('Un responsable ne peut créer que des comptes employés.');
        }
        if (Buffer.byteLength(input.password, 'utf8') > 72) {
            throw new ConflictException('Le mot de passe ne peut pas dépasser 72 octets.');
        }
        const avatarDataUrl = input.avatarDataUrl
            ? validateAvatarDataUrl(input.avatarDataUrl)
            : null;
        const user = this.users.create({
            email: input.email,
            firstName: input.firstName,
            lastName: input.lastName,
            avatarDataUrl,
            passwordHash: await bcrypt.hash(input.password, 12),
            role,
            isActive: true,
            isApproved: true,
        });
        try {
            return await this.users.save(user);
        }
        catch (error) {
            if (error instanceof QueryFailedError &&
                error.driverError.code === '23505') {
                throw new ConflictException('Cette adresse e-mail est déjà utilisée.');
            }
            throw error;
        }
    }
    async update(id, input, actor) {
        const user = await this.users.findOneBy({ id });
        if (!user)
            throw new NotFoundException('Compte introuvable.');
        if (actor.role === UserRole.MANAGER && user.role !== UserRole.EMPLOYEE) {
            throw new ForbiddenException('Un responsable ne peut gérer que les comptes employés.');
        }
        if (actor.role !== UserRole.ADMIN && !user.isApproved) {
            throw new ForbiddenException('Seul un administrateur peut valider un nouveau compte.');
        }
        if (user.id === actor.id && input.isActive === false) {
            throw new ForbiddenException('Vous ne pouvez pas désactiver votre compte.');
        }
        if (actor.role === UserRole.MANAGER &&
            input.role !== undefined &&
            input.role !== UserRole.EMPLOYEE) {
            throw new ForbiddenException('Un responsable ne peut pas attribuer ce rôle.');
        }
        const targetRole = input.role ?? user.role;
        const targetActive = input.isActive ?? user.isActive;
        if (user.role === UserRole.ADMIN &&
            user.isActive &&
            (targetRole !== UserRole.ADMIN || !targetActive) &&
            (await this.users.countBy({ role: UserRole.ADMIN, isActive: true })) <= 1) {
            throw new ForbiddenException('Le dernier administrateur actif ne peut pas être désactivé.');
        }
        Object.assign(user, input);
        if (actor.role === UserRole.ADMIN && input.isActive === true) {
            user.isApproved = true;
        }
        return this.users.save(user);
    }
    async resetPassword(id, newPassword) {
        if (Buffer.byteLength(newPassword, 'utf8') > 72) {
            throw new ConflictException('Le mot de passe ne peut pas dépasser 72 octets.');
        }
        const user = await this.users.findOneBy({ id });
        if (!user)
            throw new NotFoundException('Compte introuvable.');
        user.passwordHash = await bcrypt.hash(newPassword, 12);
        user.passwordResetTokenHash = null;
        user.passwordResetExpiresAt = null;
        user.authVersion = (user.authVersion ?? 0) + 1;
        await this.users.save(user);
        return { success: true };
    }
};
UsersService = __decorate([
    Injectable(),
    __param(0, InjectRepository(User)),
    __metadata("design:paramtypes", [Repository])
], UsersService);
export { UsersService };
function validateAvatarDataUrl(dataUrl) {
    const base64 = dataUrl.slice('data:image/jpeg;base64,'.length);
    const image = Buffer.from(base64, 'base64');
    const isJpeg = image.length >= 3 &&
        image[0] === 0xff &&
        image[1] === 0xd8 &&
        image[2] === 0xff;
    if (image.length > 55 * 1024 ||
        image.toString('base64') !== base64 ||
        !isJpeg) {
        throw new BadRequestException('La photo de profil est invalide ou trop volumineuse.');
    }
    return dataUrl;
}
//# sourceMappingURL=users.service.js.map