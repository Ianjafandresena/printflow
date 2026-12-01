var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn, } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { Supplier } from '../../suppliers/entities/supplier.entity.js';
import { PurchaseOrderStatus } from '../purchase-order-status.enum.js';
import { PurchaseOrderItem } from './purchase-order-item.entity.js';
import { PurchaseReceipt } from './purchase-receipt.entity.js';
import { SupplierInvoice } from './supplier-invoice.entity.js';
let PurchaseOrder = class PurchaseOrder {
    id;
    companyId;
    reference;
    supplierId;
    supplier;
    createdById;
    createdByMembershipId;
    createdBy;
    status;
    total;
    expectedDeliveryDate;
    createdAt;
    updatedAt;
    items;
    receipts;
    invoices;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], PurchaseOrder.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], PurchaseOrder.prototype, "companyId", void 0);
__decorate([
    Column({ type: 'varchar', length: 40 }),
    __metadata("design:type", String)
], PurchaseOrder.prototype, "reference", void 0);
__decorate([
    Column({ name: 'supplier_id', type: 'uuid' }),
    __metadata("design:type", String)
], PurchaseOrder.prototype, "supplierId", void 0);
__decorate([
    ManyToOne(() => Supplier, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'supplier_id' }),
    __metadata("design:type", Supplier)
], PurchaseOrder.prototype, "supplier", void 0);
__decorate([
    Column({ name: 'created_by_id', type: 'uuid' }),
    __metadata("design:type", String)
], PurchaseOrder.prototype, "createdById", void 0);
__decorate([
    Column({
        name: 'created_by_membership_id',
        type: 'uuid',
        nullable: true,
        select: false,
    }),
    __metadata("design:type", Object)
], PurchaseOrder.prototype, "createdByMembershipId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'created_by_id' }),
    __metadata("design:type", User)
], PurchaseOrder.prototype, "createdBy", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: PurchaseOrderStatus.DRAFT }),
    __metadata("design:type", String)
], PurchaseOrder.prototype, "status", void 0);
__decorate([
    Column({ type: 'numeric', precision: 16, scale: 2 }),
    __metadata("design:type", String)
], PurchaseOrder.prototype, "total", void 0);
__decorate([
    Column({ name: 'expected_delivery_date', type: 'date', nullable: true }),
    __metadata("design:type", Object)
], PurchaseOrder.prototype, "expectedDeliveryDate", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PurchaseOrder.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PurchaseOrder.prototype, "updatedAt", void 0);
__decorate([
    OneToMany(() => PurchaseOrderItem, (item) => item.order),
    __metadata("design:type", Object)
], PurchaseOrder.prototype, "items", void 0);
__decorate([
    OneToMany(() => PurchaseReceipt, (receipt) => receipt.purchaseOrder),
    __metadata("design:type", Object)
], PurchaseOrder.prototype, "receipts", void 0);
__decorate([
    OneToMany(() => SupplierInvoice, (invoice) => invoice.purchaseOrder),
    __metadata("design:type", Object)
], PurchaseOrder.prototype, "invoices", void 0);
PurchaseOrder = __decorate([
    Entity({ name: 'purchase_orders' }),
    Index('purchase_orders_company_reference_unique', ['companyId', 'reference'], {
        unique: true,
        where: '"company_id" IS NOT NULL',
    }),
    Index('purchase_orders_legacy_reference_unique', ['reference'], {
        unique: true,
        where: '"company_id" IS NULL',
    })
], PurchaseOrder);
export { PurchaseOrder };
//# sourceMappingURL=purchase-order.entity.js.map