var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, Column, } from 'typeorm';
import { CompanyMembership } from './company-membership.entity.js';
let CompanySession = class CompanySession {
    id;
    membershipId;
    membership;
    expiresAt;
    revokedAt;
    createdAt;
};
__decorate([
    PrimaryColumn({ type: 'uuid' }),
    __metadata("design:type", String)
], CompanySession.prototype, "id", void 0);
__decorate([
    Column({ name: 'membership_id', type: 'uuid' }),
    __metadata("design:type", String)
], CompanySession.prototype, "membershipId", void 0);
__decorate([
    ManyToOne(() => CompanyMembership, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'membership_id' }),
    __metadata("design:type", CompanyMembership)
], CompanySession.prototype, "membership", void 0);
__decorate([
    Column({ name: 'expires_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CompanySession.prototype, "expiresAt", void 0);
__decorate([
    Column({ name: 'revoked_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], CompanySession.prototype, "revokedAt", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CompanySession.prototype, "createdAt", void 0);
CompanySession = __decorate([
    Entity({ name: 'company_sessions' }),
    Index('company_sessions_membership_id_idx', ['membershipId'])
], CompanySession);
export { CompanySession };
//# sourceMappingURL=company-session.entity.js.map