var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { SupplierInvoice } from './supplier-invoice.entity.js';
let SupplierPayment = class SupplierPayment {
    id;
    companyId;
    supplierInvoiceId;
    invoice;
    amount;
    paymentMethod;
    paidAt;
    reference;
    observations;
    createdById;
    createdByMembershipId;
    createdBy;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], SupplierPayment.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], SupplierPayment.prototype, "companyId", void 0);
__decorate([
    Column({ name: 'supplier_invoice_id', type: 'uuid' }),
    __metadata("design:type", String)
], SupplierPayment.prototype, "supplierInvoiceId", void 0);
__decorate([
    ManyToOne(() => SupplierInvoice, (invoice) => invoice.payments, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'supplier_invoice_id' }),
    __metadata("design:type", Object)
], SupplierPayment.prototype, "invoice", void 0);
__decorate([
    Column({ type: 'numeric', precision: 16, scale: 2 }),
    __metadata("design:type", String)
], SupplierPayment.prototype, "amount", void 0);
__decorate([
    Column({ name: 'payment_method', type: 'varchar', length: 30 }),
    __metadata("design:type", String)
], SupplierPayment.prototype, "paymentMethod", void 0);
__decorate([
    Column({ name: 'paid_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], SupplierPayment.prototype, "paidAt", void 0);
__decorate([
    Column({ type: 'varchar', length: 120, nullable: true }),
    __metadata("design:type", Object)
], SupplierPayment.prototype, "reference", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], SupplierPayment.prototype, "observations", void 0);
__decorate([
    Column({ name: 'created_by_id', type: 'uuid' }),
    __metadata("design:type", String)
], SupplierPayment.prototype, "createdById", void 0);
__decorate([
    Column({
        name: 'created_by_membership_id',
        type: 'uuid',
        nullable: true,
        select: false,
    }),
    __metadata("design:type", Object)
], SupplierPayment.prototype, "createdByMembershipId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'created_by_id' }),
    __metadata("design:type", Object)
], SupplierPayment.prototype, "createdBy", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], SupplierPayment.prototype, "createdAt", void 0);
SupplierPayment = __decorate([
    Entity({ name: 'supplier_payments' })
], SupplierPayment);
export { SupplierPayment };
//# sourceMappingURL=supplier-payment.entity.js.map