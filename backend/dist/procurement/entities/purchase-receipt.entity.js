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
import { PurchaseOrder } from './purchase-order.entity.js';
import { PurchaseReceiptItem } from './purchase-receipt-item.entity.js';
import { PurchaseReceiptStatus } from '../purchase-receipt-status.enum.js';
let PurchaseReceipt = class PurchaseReceipt {
    id;
    companyId;
    reference;
    purchaseOrderId;
    purchaseOrder;
    receivedById;
    receivedByMembershipId;
    receivedBy;
    status;
    receivedAt;
    deliveryNote;
    observations;
    excessAuthorized;
    validatedAt;
    createdAt;
    items;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], PurchaseReceipt.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], PurchaseReceipt.prototype, "companyId", void 0);
__decorate([
    Column({ type: 'varchar', length: 40 }),
    __metadata("design:type", String)
], PurchaseReceipt.prototype, "reference", void 0);
__decorate([
    Column({ name: 'purchase_order_id', type: 'uuid' }),
    __metadata("design:type", String)
], PurchaseReceipt.prototype, "purchaseOrderId", void 0);
__decorate([
    ManyToOne(() => PurchaseOrder, (order) => order.receipts, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'purchase_order_id' }),
    __metadata("design:type", Object)
], PurchaseReceipt.prototype, "purchaseOrder", void 0);
__decorate([
    Column({ name: 'received_by_id', type: 'uuid' }),
    __metadata("design:type", String)
], PurchaseReceipt.prototype, "receivedById", void 0);
__decorate([
    Column({
        name: 'received_by_membership_id',
        type: 'uuid',
        nullable: true,
        select: false,
    }),
    __metadata("design:type", Object)
], PurchaseReceipt.prototype, "receivedByMembershipId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'received_by_id' }),
    __metadata("design:type", Object)
], PurchaseReceipt.prototype, "receivedBy", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: PurchaseReceiptStatus.DRAFT }),
    __metadata("design:type", String)
], PurchaseReceipt.prototype, "status", void 0);
__decorate([
    Column({ name: 'received_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PurchaseReceipt.prototype, "receivedAt", void 0);
__decorate([
    Column({ name: 'delivery_note', type: 'varchar', length: 120, nullable: true }),
    __metadata("design:type", Object)
], PurchaseReceipt.prototype, "deliveryNote", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], PurchaseReceipt.prototype, "observations", void 0);
__decorate([
    Column({ name: 'excess_authorized', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], PurchaseReceipt.prototype, "excessAuthorized", void 0);
__decorate([
    Column({ name: 'validated_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], PurchaseReceipt.prototype, "validatedAt", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PurchaseReceipt.prototype, "createdAt", void 0);
__decorate([
    OneToMany(() => PurchaseReceiptItem, (item) => item.receipt),
    __metadata("design:type", Object)
], PurchaseReceipt.prototype, "items", void 0);
PurchaseReceipt = __decorate([
    Entity({ name: 'purchase_receipts' }),
    Index('purchase_receipts_company_reference_unique', ['companyId', 'reference'], { unique: true, where: '"company_id" IS NOT NULL' }),
    Index('purchase_receipts_legacy_reference_unique', ['reference'], {
        unique: true,
        where: '"company_id" IS NULL',
    })
], PurchaseReceipt);
export { PurchaseReceipt };
//# sourceMappingURL=purchase-receipt.entity.js.map