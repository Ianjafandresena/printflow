var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { CreateDateColumn, Entity, Index, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn, Column, } from 'typeorm';
import { CompanyStatus } from '../company.enums.js';
import { CompanyMembership } from './company-membership.entity.js';
let Company = class Company {
    id;
    name;
    status;
    memberLimit;
    logoDataUrl;
    memberships;
    createdAt;
    updatedAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], Company.prototype, "id", void 0);
__decorate([
    Column({ type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], Company.prototype, "name", void 0);
__decorate([
    Column({
        type: 'varchar',
        length: 20,
        default: CompanyStatus.ACTIVE,
    }),
    __metadata("design:type", String)
], Company.prototype, "status", void 0);
__decorate([
    Column({ name: 'member_limit', type: 'integer', default: 2 }),
    __metadata("design:type", Number)
], Company.prototype, "memberLimit", void 0);
__decorate([
    Column({ name: 'logo_data_url', type: 'text', nullable: true, select: false }),
    __metadata("design:type", Object)
], Company.prototype, "logoDataUrl", void 0);
__decorate([
    OneToMany(() => CompanyMembership, (membership) => membership.company),
    __metadata("design:type", Array)
], Company.prototype, "memberships", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Company.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Company.prototype, "updatedAt", void 0);
Company = __decorate([
    Entity({ name: 'companies' }),
    Index('companies_name_idx', ['name'])
], Company);
export { Company };
//# sourceMappingURL=company.entity.js.map