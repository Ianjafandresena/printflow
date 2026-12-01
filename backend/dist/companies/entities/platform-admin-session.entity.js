var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, } from 'typeorm';
import { PlatformAdminAccount } from './platform-admin-account.entity.js';
let PlatformAdminSession = class PlatformAdminSession {
    id;
    platformAdminAccountId;
    platformAdminAccount;
    expiresAt;
    revokedAt;
    createdAt;
};
__decorate([
    PrimaryColumn({ type: 'uuid' }),
    __metadata("design:type", String)
], PlatformAdminSession.prototype, "id", void 0);
__decorate([
    Column({ name: 'platform_admin_account_id', type: 'uuid' }),
    __metadata("design:type", String)
], PlatformAdminSession.prototype, "platformAdminAccountId", void 0);
__decorate([
    ManyToOne(() => PlatformAdminAccount, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'platform_admin_account_id' }),
    __metadata("design:type", PlatformAdminAccount)
], PlatformAdminSession.prototype, "platformAdminAccount", void 0);
__decorate([
    Column({ name: 'expires_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PlatformAdminSession.prototype, "expiresAt", void 0);
__decorate([
    Column({ name: 'revoked_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], PlatformAdminSession.prototype, "revokedAt", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PlatformAdminSession.prototype, "createdAt", void 0);
PlatformAdminSession = __decorate([
    Entity({ name: 'platform_admin_sessions' }),
    Index('platform_admin_sessions_account_id_idx', ['platformAdminAccountId'])
], PlatformAdminSession);
export { PlatformAdminSession };
//# sourceMappingURL=platform-admin-session.entity.js.map