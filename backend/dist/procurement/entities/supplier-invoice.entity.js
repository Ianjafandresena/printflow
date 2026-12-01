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
import { SupplierInvoiceStatus } from '../supplier-invoice-status.enum.js';
import { PurchaseOrder } from './purchase-order.entity.js';
import { SupplierPayment } from './supplier-payment.entity.js';
let SupplierInvoice = class SupplierInvoice {
    id;
    companyId;
    purchaseOrderId;
    purchaseOrder;
    supplierId;
    invoiceNumber;
    total;
    status;
    invoiceDate;
    dueDate;
    observations;
    createdById;
    createdByMembershipId;
    createdBy;
    createdAt;
    payments;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], SupplierInvoice.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], SupplierInvoice.prototype, "companyId", void 0);
__decorate([
    Column({ name: 'purchase_order_id', type: 'uuid' }),
    __metadata("design:type", String)
], SupplierInvoice.prototype, "purchaseOrderId", void 0);
__decorate([
    ManyToOne(() => PurchaseOrder, (order) => order.invoices, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'purchase_order_id' }),
    __metadata("design:type", Object)
], SupplierInvoice.prototype, "purchaseOrder", void 0);
__decorate([
    Column({ name: 'supplier_id', type: 'uuid' }),
    __metadata("design:type", String)
], SupplierInvoice.prototype, "supplierId", void 0);
__decorate([
    Column({ name: 'invoice_number', type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], SupplierInvoice.prototype, "invoiceNumber", void 0);
__decorate([
    Column({ type: 'numeric', precision: 16, scale: 2 }),
    __metadata("design:type", String)
], SupplierInvoice.prototype, "total", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: SupplierInvoiceStatus.TO_VERIFY }),
    __metadata("design:type", String)
], SupplierInvoice.prototype, "status", void 0);
__decorate([
    Column({ name: 'invoice_date', type: 'date', nullable: true }),
    __metadata("design:type", Object)
], SupplierInvoice.prototype, "invoiceDate", void 0);
__decorate([
    Column({ name: 'due_date', type: 'date', nullable: true }),
    __metadata("design:type", Object)
], SupplierInvoice.prototype, "dueDate", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], SupplierInvoice.prototype, "observations", void 0);
__decorate([
    Column({ name: 'created_by_id', type: 'uuid' }),
    __metadata("design:type", String)
], SupplierInvoice.prototype, "createdById", void 0);
__decorate([
    Column({
        name: 'created_by_membership_id',
        type: 'uuid',
        nullable: true,
        select: false,
    }),
    __metadata("design:type", Object)
], SupplierInvoice.prototype, "createdByMembershipId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'created_by_id' }),
    __metadata("design:type", Object)
], SupplierInvoice.prototype, "createdBy", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], SupplierInvoice.prototype, "createdAt", void 0);
__decorate([
    OneToMany(() => SupplierPayment, (payment) => payment.invoice),
    __metadata("design:type", Object)
], SupplierInvoice.prototype, "payments", void 0);
SupplierInvoice = __decorate([
    Entity({ name: 'supplier_invoices' }),
    Index('supplier_invoices_company_number_unique', ['companyId', 'supplierId', 'invoiceNumber'], { unique: true, where: '"company_id" IS NOT NULL' }),
    Index('supplier_invoices_legacy_number_unique', ['supplierId', 'invoiceNumber'], {
        unique: true,
        where: '"company_id" IS NULL',
    })
], SupplierInvoice);
export { SupplierInvoice };
//# sourceMappingURL=supplier-invoice.entity.js.map