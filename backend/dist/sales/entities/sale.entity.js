var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { PaymentMethod, SaleStatus } from '../sale-status.enum.js';
import { SaleItem } from './sale-item.entity.js';
import { SaleRefund } from './sale-refund.entity.js';
let Sale = class Sale {
    id;
    companyId;
    reference;
    employeeId;
    employeeMembershipId;
    idempotencyKey;
    employee;
    customerName;
    paymentMethod;
    status;
    total;
    createdAt;
    items;
    refunds;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], Sale.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], Sale.prototype, "companyId", void 0);
__decorate([
    Column({ type: 'varchar', length: 40 }),
    __metadata("design:type", String)
], Sale.prototype, "reference", void 0);
__decorate([
    Column({ name: 'employee_id', type: 'uuid' }),
    __metadata("design:type", String)
], Sale.prototype, "employeeId", void 0);
__decorate([
    Column({
        name: 'employee_membership_id',
        type: 'uuid',
        nullable: true,
        select: false,
    }),
    __metadata("design:type", Object)
], Sale.prototype, "employeeMembershipId", void 0);
__decorate([
    Column({ name: 'idempotency_key', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], Sale.prototype, "idempotencyKey", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'employee_id' }),
    __metadata("design:type", User)
], Sale.prototype, "employee", void 0);
__decorate([
    Column({ name: 'customer_name', type: 'varchar', length: 160, nullable: true }),
    __metadata("design:type", Object)
], Sale.prototype, "customerName", void 0);
__decorate([
    Column({ name: 'payment_method', type: 'varchar', length: 30 }),
    __metadata("design:type", String)
], Sale.prototype, "paymentMethod", void 0);
__decorate([
    Column({ type: 'varchar', length: 20 }),
    __metadata("design:type", String)
], Sale.prototype, "status", void 0);
__decorate([
    Column({ type: 'numeric', precision: 16, scale: 2 }),
    __metadata("design:type", String)
], Sale.prototype, "total", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Sale.prototype, "createdAt", void 0);
__decorate([
    OneToMany(() => SaleItem, (item) => item.sale),
    __metadata("design:type", Object)
], Sale.prototype, "items", void 0);
__decorate([
    OneToMany(() => SaleRefund, (refund) => refund.sale),
    __metadata("design:type", Object)
], Sale.prototype, "refunds", void 0);
Sale = __decorate([
    Entity({ name: 'sales' }),
    Index('sales_company_id_id_unique', ['companyId', 'id'], { unique: true }),
    Index('sales_company_reference_unique', ['companyId', 'reference'], {
        unique: true,
    }),
    Index('sales_legacy_reference_unique', ['reference'], {
        unique: true,
        where: '"company_id" IS NULL',
    }),
    Index('sales_company_idempotency_key_unique', ['companyId', 'idempotencyKey'], {
        unique: true,
        where: '"company_id" IS NOT NULL AND "idempotency_key" IS NOT NULL',
    }),
    Index('sales_legacy_idempotency_key_unique', ['idempotencyKey'], {
        unique: true,
        where: '"company_id" IS NULL AND "idempotency_key" IS NOT NULL',
    })
], Sale);
export { Sale };
//# sourceMappingURL=sale.entity.js.map