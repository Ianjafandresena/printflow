var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryGeneratedColumn, } from 'typeorm';
import { RoleScope } from '../role-scope.enum.js';
import { RolePermission } from './role-permission.entity.js';
let Permission = class Permission {
    id;
    code;
    scope;
    description;
    rolePermissions;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], Permission.prototype, "id", void 0);
__decorate([
    Column({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], Permission.prototype, "code", void 0);
__decorate([
    Column({ type: 'varchar', length: 10 }),
    __metadata("design:type", String)
], Permission.prototype, "scope", void 0);
__decorate([
    Column({ type: 'varchar', length: 180 }),
    __metadata("design:type", String)
], Permission.prototype, "description", void 0);
__decorate([
    OneToMany(() => RolePermission, (rolePermission) => rolePermission.permission),
    __metadata("design:type", Object)
], Permission.prototype, "rolePermissions", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Permission.prototype, "createdAt", void 0);
Permission = __decorate([
    Entity({ name: 'permissions' }),
    Index('permissions_code_unique', ['code'], { unique: true }),
    Index('permissions_id_scope_unique', ['id', 'scope'], { unique: true })
], Permission);
export { Permission };
//# sourceMappingURL=permission.entity.js.map