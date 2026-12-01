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
import { CashSession } from './cash-session.entity.js';
let CashMovement = class CashMovement {
    id;
    companyId;
    sessionId;
    session;
    type;
    direction;
    amount;
    reference;
    reason;
    createdById;
    createdByMembershipId;
    sourceSaleId;
    sourceSupplierPaymentId;
    sourcePrintingJobId;
    createdBy;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], CashMovement.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], CashMovement.prototype, "companyId", void 0);
__decorate([
    Column({ name: 'session_id', type: 'uuid' }),
    __metadata("design:type", String)
], CashMovement.prototype, "sessionId", void 0);
__decorate([
    ManyToOne(() => CashSession, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'session_id' }),
    __metadata("design:type", Object)
], CashMovement.prototype, "session", void 0);
__decorate([
    Column({ type: 'varchar', length: 20 }),
    __metadata("design:type", String)
], CashMovement.prototype, "type", void 0);
__decorate([
    Column({ type: 'varchar', length: 3 }),
    __metadata("design:type", String)
], CashMovement.prototype, "direction", void 0);
__decorate([
    Column({ type: 'numeric', precision: 16, scale: 2 }),
    __metadata("design:type", String)
], CashMovement.prototype, "amount", void 0);
__decorate([
    Column({ type: 'varchar', length: 80, nullable: true }),
    __metadata("design:type", Object)
], CashMovement.prototype, "reference", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], CashMovement.prototype, "reason", void 0);
__decorate([
    Column({ name: 'created_by_id', type: 'uuid' }),
    __metadata("design:type", String)
], CashMovement.prototype, "createdById", void 0);
__decorate([
    Column({
        name: 'created_by_membership_id',
        type: 'uuid',
        nullable: true,
        select: false,
    }),
    __metadata("design:type", Object)
], CashMovement.prototype, "createdByMembershipId", void 0);
__decorate([
    Column({
        name: 'source_sale_id',
        type: 'uuid',
        nullable: true,
        select: false,
    }),
    __metadata("design:type", Object)
], CashMovement.prototype, "sourceSaleId", void 0);
__decorate([
    Column({
        name: 'source_supplier_payment_id',
        type: 'uuid',
        nullable: true,
        select: false,
    }),
    __metadata("design:type", Object)
], CashMovement.prototype, "sourceSupplierPaymentId", void 0);
__decorate([
    Column({
        name: 'source_printing_job_id',
        type: 'uuid',
        nullable: true,
        select: false,
    }),
    __metadata("design:type", Object)
], CashMovement.prototype, "sourcePrintingJobId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'created_by_id' }),
    __metadata("design:type", Object)
], CashMovement.prototype, "createdBy", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CashMovement.prototype, "createdAt", void 0);
CashMovement = __decorate([
    Entity({ name: 'cash_movements' }),
    Index('cash_movements_session_created_idx', ['sessionId', 'createdAt']),
    Index('cash_movements_company_session_created_idx', [
        'companyId',
        'sessionId',
        'createdAt',
    ])
], CashMovement);
export { CashMovement };
//# sourceMappingURL=cash-movement.entity.js.map