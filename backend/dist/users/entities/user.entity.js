var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, } from 'typeorm';
import { UserRole } from '../user-role.enum.js';
let User = class User {
    id;
    email;
    passwordHash;
    firstName;
    lastName;
    avatarDataUrl;
    passwordResetTokenHash;
    passwordResetExpiresAt;
    authVersion;
    role;
    isActive;
    isApproved;
    requiresCompanyContext;
    termsAcceptedAt;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], User.prototype, "id", void 0);
__decorate([
    Column({ type: 'varchar', length: 254 }),
    __metadata("design:type", String)
], User.prototype, "email", void 0);
__decorate([
    Column({ name: 'password_hash', type: 'varchar', length: 255, select: false }),
    __metadata("design:type", String)
], User.prototype, "passwordHash", void 0);
__decorate([
    Column({ name: 'first_name', type: 'varchar', length: 80 }),
    __metadata("design:type", String)
], User.prototype, "firstName", void 0);
__decorate([
    Column({ name: 'last_name', type: 'varchar', length: 80 }),
    __metadata("design:type", String)
], User.prototype, "lastName", void 0);
__decorate([
    Column({ name: 'avatar_data_url', type: 'text', nullable: true }),
    __metadata("design:type", Object)
], User.prototype, "avatarDataUrl", void 0);
__decorate([
    Column({
        name: 'password_reset_token_hash',
        type: 'varchar',
        length: 64,
        nullable: true,
        select: false,
    }),
    __metadata("design:type", Object)
], User.prototype, "passwordResetTokenHash", void 0);
__decorate([
    Column({
        name: 'password_reset_expires_at',
        type: 'timestamptz',
        nullable: true,
        select: false,
    }),
    __metadata("design:type", Object)
], User.prototype, "passwordResetExpiresAt", void 0);
__decorate([
    Column({ name: 'auth_version', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], User.prototype, "authVersion", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: UserRole.EMPLOYEE }),
    __metadata("design:type", String)
], User.prototype, "role", void 0);
__decorate([
    Column({ name: 'is_active', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], User.prototype, "isActive", void 0);
__decorate([
    Column({ name: 'is_approved', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], User.prototype, "isApproved", void 0);
__decorate([
    Column({
        name: 'requires_company_context',
        type: 'boolean',
        default: false,
    }),
    __metadata("design:type", Boolean)
], User.prototype, "requiresCompanyContext", void 0);
__decorate([
    Column({ name: 'terms_accepted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], User.prototype, "termsAcceptedAt", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], User.prototype, "createdAt", void 0);
User = __decorate([
    Entity({ name: 'users' }),
    Index('users_email_unique', ['email'], { unique: true })
], User);
export { User };
//# sourceMappingURL=user.entity.js.map