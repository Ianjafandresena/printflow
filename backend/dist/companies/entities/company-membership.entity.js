var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn, } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { MembershipRole, MembershipStatus } from '../company.enums.js';
import { Company } from './company.entity.js';
import { Role } from '../../rbac/entities/role.entity.js';
import { RoleScope } from '../../rbac/role-scope.enum.js';
let CompanyMembership = class CompanyMembership {
    id;
    companyId;
    company;
    userId;
    user;
    role;
    roleId;
    roleScope;
    roleDefinition;
    status;
    createdAt;
    updatedAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], CompanyMembership.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid' }),
    __metadata("design:type", String)
], CompanyMembership.prototype, "companyId", void 0);
__decorate([
    ManyToOne(() => Company, (company) => company.memberships, {
        onDelete: 'CASCADE',
    }),
    JoinColumn({ name: 'company_id' }),
    __metadata("design:type", Object)
], CompanyMembership.prototype, "company", void 0);
__decorate([
    Column({ name: 'user_id', type: 'uuid' }),
    __metadata("design:type", String)
], CompanyMembership.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", User)
], CompanyMembership.prototype, "user", void 0);
__decorate([
    Column({ type: 'varchar', length: 20 }),
    __metadata("design:type", String)
], CompanyMembership.prototype, "role", void 0);
__decorate([
    Column({ name: 'role_id', type: 'uuid' }),
    __metadata("design:type", String)
], CompanyMembership.prototype, "roleId", void 0);
__decorate([
    Column({
        name: 'role_scope',
        type: 'varchar',
        length: 10,
        default: RoleScope.COMPANY,
    }),
    __metadata("design:type", String)
], CompanyMembership.prototype, "roleScope", void 0);
__decorate([
    ManyToOne(() => Role, { onDelete: 'RESTRICT' }),
    JoinColumn([
        { name: 'role_id', referencedColumnName: 'id' },
        { name: 'role_scope', referencedColumnName: 'scope' },
    ]),
    __metadata("design:type", Object)
], CompanyMembership.prototype, "roleDefinition", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: MembershipStatus.PENDING }),
    __metadata("design:type", String)
], CompanyMembership.prototype, "status", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CompanyMembership.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CompanyMembership.prototype, "updatedAt", void 0);
CompanyMembership = __decorate([
    Entity({ name: 'company_memberships' }),
    Index('company_memberships_company_user_unique', ['companyId', 'userId'], { unique: true }),
    Index('company_memberships_company_id_id_unique', ['companyId', 'id'], {
        unique: true,
    }),
    Index('company_memberships_company_id_id_user_id_unique', ['companyId', 'id', 'userId'], { unique: true }),
    Index('company_memberships_user_id_idx', ['userId'])
], CompanyMembership);
export { CompanyMembership };
//# sourceMappingURL=company-membership.entity.js.map