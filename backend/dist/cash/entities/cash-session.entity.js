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
import { User } from '../../users/entities/user.entity.js';
let CashSession = class CashSession {
    id;
    companyId;
    openedById;
    openedByMembershipId;
    openedBy;
    openingBalance;
    openedAt;
    closedById;
    closedByMembershipId;
    closedBy;
    closedAt;
    expectedBalance;
    countedBalance;
    difference;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], CashSession.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], CashSession.prototype, "companyId", void 0);
__decorate([
    Column({ name: 'opened_by_id', type: 'uuid' }),
    __metadata("design:type", String)
], CashSession.prototype, "openedById", void 0);
__decorate([
    Column({
        name: 'opened_by_membership_id',
        type: 'uuid',
        nullable: true,
        select: false,
    }),
    __metadata("design:type", Object)
], CashSession.prototype, "openedByMembershipId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'opened_by_id' }),
    __metadata("design:type", Object)
], CashSession.prototype, "openedBy", void 0);
__decorate([
    Column({ name: 'opening_balance', type: 'numeric', precision: 16, scale: 2 }),
    __metadata("design:type", String)
], CashSession.prototype, "openingBalance", void 0);
__decorate([
    CreateDateColumn({ name: 'opened_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CashSession.prototype, "openedAt", void 0);
__decorate([
    Column({ name: 'closed_by_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], CashSession.prototype, "closedById", void 0);
__decorate([
    Column({
        name: 'closed_by_membership_id',
        type: 'uuid',
        nullable: true,
        select: false,
    }),
    __metadata("design:type", Object)
], CashSession.prototype, "closedByMembershipId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'RESTRICT', nullable: true }),
    JoinColumn({ name: 'closed_by_id' }),
    __metadata("design:type", Object)
], CashSession.prototype, "closedBy", void 0);
__decorate([
    Column({ name: 'closed_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], CashSession.prototype, "closedAt", void 0);
__decorate([
    Column({ name: 'expected_balance', type: 'numeric', precision: 16, scale: 2, nullable: true }),
    __metadata("design:type", Object)
], CashSession.prototype, "expectedBalance", void 0);
__decorate([
    Column({ name: 'counted_balance', type: 'numeric', precision: 16, scale: 2, nullable: true }),
    __metadata("design:type", Object)
], CashSession.prototype, "countedBalance", void 0);
__decorate([
    Column({ type: 'numeric', precision: 16, scale: 2, nullable: true }),
    __metadata("design:type", Object)
], CashSession.prototype, "difference", void 0);
CashSession = __decorate([
    Entity({ name: 'cash_sessions' }),
    Index('cash_sessions_company_id_id_unique', ['companyId', 'id'], {
        unique: true,
    }),
    Index('cash_sessions_one_open_per_company_unique', ['companyId'], {
        unique: true,
        where: '"closed_at" IS NULL AND "company_id" IS NOT NULL',
    })
], CashSession);
export { CashSession };
//# sourceMappingURL=cash-session.entity.js.map