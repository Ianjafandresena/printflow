var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn, } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { PlatformAdminStatus } from '../company.enums.js';
import { Role } from '../../rbac/entities/role.entity.js';
import { RoleScope } from '../../rbac/role-scope.enum.js';
let PlatformAdminAccount = class PlatformAdminAccount {
    id;
    userId;
    user;
    roleId;
    roleScope;
    roleDefinition;
    status;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], PlatformAdminAccount.prototype, "id", void 0);
__decorate([
    Column({ name: 'user_id', type: 'uuid', unique: true }),
    __metadata("design:type", String)
], PlatformAdminAccount.prototype, "userId", void 0);
__decorate([
    OneToOne(() => User, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", User)
], PlatformAdminAccount.prototype, "user", void 0);
__decorate([
    Column({ name: 'role_id', type: 'uuid' }),
    __metadata("design:type", String)
], PlatformAdminAccount.prototype, "roleId", void 0);
__decorate([
    Column({
        name: 'role_scope',
        type: 'varchar',
        length: 10,
        default: RoleScope.PLATFORM,
    }),
    __metadata("design:type", String)
], PlatformAdminAccount.prototype, "roleScope", void 0);
__decorate([
    ManyToOne(() => Role, { onDelete: 'RESTRICT' }),
    JoinColumn([
        { name: 'role_id', referencedColumnName: 'id' },
        { name: 'role_scope', referencedColumnName: 'scope' },
    ]),
    __metadata("design:type", Object)
], PlatformAdminAccount.prototype, "roleDefinition", void 0);
__decorate([
    Column({
        type: 'varchar',
        length: 20,
        default: PlatformAdminStatus.ACTIVE,
    }),
    __metadata("design:type", String)
], PlatformAdminAccount.prototype, "status", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PlatformAdminAccount.prototype, "createdAt", void 0);
PlatformAdminAccount = __decorate([
    Entity({ name: 'platform_admin_accounts' })
], PlatformAdminAccount);
export { PlatformAdminAccount };
//# sourceMappingURL=platform-admin-account.entity.js.map