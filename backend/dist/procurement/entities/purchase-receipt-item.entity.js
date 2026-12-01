var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, } from 'typeorm';
import { quantityTransformer } from '../../common/utils/quantity.transformer.js';
import { Product } from '../../products/entities/product.entity.js';
import { PurchaseOrderItem } from './purchase-order-item.entity.js';
import { PurchaseReceipt } from './purchase-receipt.entity.js';
let PurchaseReceiptItem = class PurchaseReceiptItem {
    id;
    companyId;
    purchaseReceiptId;
    receipt;
    purchaseOrderId;
    purchaseOrderItemId;
    purchaseOrderItem;
    productId;
    product;
    productName;
    acceptedQuantity;
    rejectedQuantity;
    observations;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], PurchaseReceiptItem.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], PurchaseReceiptItem.prototype, "companyId", void 0);
__decorate([
    Column({ name: 'purchase_receipt_id', type: 'uuid' }),
    __metadata("design:type", String)
], PurchaseReceiptItem.prototype, "purchaseReceiptId", void 0);
__decorate([
    ManyToOne(() => PurchaseReceipt, (receipt) => receipt.items, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'purchase_receipt_id' }),
    __metadata("design:type", Object)
], PurchaseReceiptItem.prototype, "receipt", void 0);
__decorate([
    Column({ name: 'purchase_order_id', type: 'uuid' }),
    __metadata("design:type", String)
], PurchaseReceiptItem.prototype, "purchaseOrderId", void 0);
__decorate([
    Column({ name: 'purchase_order_item_id', type: 'uuid' }),
    __metadata("design:type", String)
], PurchaseReceiptItem.prototype, "purchaseOrderItemId", void 0);
__decorate([
    ManyToOne(() => PurchaseOrderItem, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'purchase_order_item_id' }),
    __metadata("design:type", Object)
], PurchaseReceiptItem.prototype, "purchaseOrderItem", void 0);
__decorate([
    Column({ name: 'product_id', type: 'uuid' }),
    __metadata("design:type", String)
], PurchaseReceiptItem.prototype, "productId", void 0);
__decorate([
    ManyToOne(() => Product, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'product_id' }),
    __metadata("design:type", Object)
], PurchaseReceiptItem.prototype, "product", void 0);
__decorate([
    Column({ name: 'product_name', type: 'varchar', length: 160 }),
    __metadata("design:type", String)
], PurchaseReceiptItem.prototype, "productName", void 0);
__decorate([
    Column({ name: 'accepted_quantity', type: 'numeric', precision: 14, scale: 3, transformer: quantityTransformer }),
    __metadata("design:type", Number)
], PurchaseReceiptItem.prototype, "acceptedQuantity", void 0);
__decorate([
    Column({ name: 'rejected_quantity', type: 'numeric', precision: 14, scale: 3, transformer: quantityTransformer }),
    __metadata("design:type", Number)
], PurchaseReceiptItem.prototype, "rejectedQuantity", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], PurchaseReceiptItem.prototype, "observations", void 0);
PurchaseReceiptItem = __decorate([
    Entity({ name: 'purchase_receipt_items' })
], PurchaseReceiptItem);
export { PurchaseReceiptItem };
//# sourceMappingURL=purchase-receipt-item.entity.js.map