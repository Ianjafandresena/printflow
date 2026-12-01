var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn, } from 'typeorm';
import { RoleScope } from '../role-scope.enum.js';
import { RolePermission } from './role-permission.entity.js';
let Role = class Role {
    id;
    code;
    scope;
    displayName;
    isPrimaryOwner;
    rolePermissions;
    createdAt;
    updatedAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], Role.prototype, "id", void 0);
__decorate([
    Column({ type: 'varchar', length: 60 }),
    __metadata("design:type", String)
], Role.prototype, "code", void 0);
__decorate([
    Column({ type: 'varchar', length: 10 }),
    __metadata("design:type", String)
], Role.prototype, "scope", void 0);
__decorate([
    Column({ name: 'display_name', type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], Role.prototype, "displayName", void 0);
__decorate([
    Column({ name: 'is_primary_owner', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Role.prototype, "isPrimaryOwner", void 0);
__decorate([
    OneToMany(() => RolePermission, (rolePermission) => rolePermission.role),
    __metadata("design:type", Object)
], Role.prototype, "rolePermissions", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Role.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Role.prototype, "updatedAt", void 0);
Role = __decorate([
    Entity({ name: 'roles' }),
    Index('roles_code_unique', ['code'], { unique: true }),
    Index('roles_id_scope_unique', ['id', 'scope'], { unique: true })
], Role);
export { Role };
//# sourceMappingURL=role.entity.js.map