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
import { PaymentMethod } from '../sale-status.enum.js';
import { Sale } from './sale.entity.js';
let SaleRefund = class SaleRefund {
    id;
    companyId;
    saleId;
    sale;
    amount;
    paymentMethod;
    reason;
    refundedById;
    refundedByMembershipId;
    refundedBy;
    refundedAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], SaleRefund.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], SaleRefund.prototype, "companyId", void 0);
__decorate([
    Column({ name: 'sale_id', type: 'uuid' }),
    __metadata("design:type", String)
], SaleRefund.prototype, "saleId", void 0);
__decorate([
    ManyToOne(() => Sale, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'sale_id' }),
    __metadata("design:type", Object)
], SaleRefund.prototype, "sale", void 0);
__decorate([
    Column({ type: 'numeric', precision: 16, scale: 2 }),
    __metadata("design:type", String)
], SaleRefund.prototype, "amount", void 0);
__decorate([
    Column({ name: 'payment_method', type: 'varchar', length: 30 }),
    __metadata("design:type", String)
], SaleRefund.prototype, "paymentMethod", void 0);
__decorate([
    Column({ type: 'text' }),
    __metadata("design:type", String)
], SaleRefund.prototype, "reason", void 0);
__decorate([
    Column({ name: 'refunded_by_id', type: 'uuid' }),
    __metadata("design:type", String)
], SaleRefund.prototype, "refundedById", void 0);
__decorate([
    Column({
        name: 'refunded_by_membership_id',
        type: 'uuid',
        nullable: true,
        select: false,
    }),
    __metadata("design:type", Object)
], SaleRefund.prototype, "refundedByMembershipId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'refunded_by_id' }),
    __metadata("design:type", Object)
], SaleRefund.prototype, "refundedBy", void 0);
__decorate([
    CreateDateColumn({ name: 'refunded_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], SaleRefund.prototype, "refundedAt", void 0);
SaleRefund = __decorate([
    Entity({ name: 'sale_refunds' }),
    Index('sale_refunds_company_sale_unique', ['companyId', 'saleId'], {
        unique: true,
        where: '"company_id" IS NOT NULL',
    }),
    Index('sale_refunds_legacy_sale_unique', ['saleId'], {
        unique: true,
        where: '"company_id" IS NULL',
    })
], SaleRefund);
export { SaleRefund };
//# sourceMappingURL=sale-refund.entity.js.map