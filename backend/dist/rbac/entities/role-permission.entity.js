var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, } from 'typeorm';
import { RoleScope } from '../role-scope.enum.js';
import { Permission } from './permission.entity.js';
import { Role } from './role.entity.js';
let RolePermission = class RolePermission {
    id;
    roleId;
    permissionId;
    scope;
    role;
    permission;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], RolePermission.prototype, "id", void 0);
__decorate([
    Column({ name: 'role_id', type: 'uuid' }),
    __metadata("design:type", String)
], RolePermission.prototype, "roleId", void 0);
__decorate([
    Column({ name: 'permission_id', type: 'uuid' }),
    __metadata("design:type", String)
], RolePermission.prototype, "permissionId", void 0);
__decorate([
    Column({ type: 'varchar', length: 10 }),
    __metadata("design:type", String)
], RolePermission.prototype, "scope", void 0);
__decorate([
    ManyToOne(() => Role, (role) => role.rolePermissions, {
        onDelete: 'CASCADE',
    }),
    JoinColumn([
        { name: 'role_id', referencedColumnName: 'id' },
        { name: 'scope', referencedColumnName: 'scope' },
    ]),
    __metadata("design:type", Object)
], RolePermission.prototype, "role", void 0);
__decorate([
    ManyToOne(() => Permission, (permission) => permission.rolePermissions, {
        onDelete: 'CASCADE',
    }),
    JoinColumn([
        { name: 'permission_id', referencedColumnName: 'id' },
        { name: 'scope', referencedColumnName: 'scope' },
    ]),
    __metadata("design:type", Object)
], RolePermission.prototype, "permission", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], RolePermission.prototype, "createdAt", void 0);
RolePermission = __decorate([
    Entity({ name: 'role_permissions' }),
    Index('role_permissions_role_permission_unique', ['roleId', 'permissionId'], { unique: true })
], RolePermission);
export { RolePermission };
//# sourceMappingURL=role-permission.entity.js.map