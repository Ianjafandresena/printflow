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
import { Product } from '../../products/entities/product.entity.js';
import { SupplierCatalogItem } from '../../suppliers/entities/supplier-catalog-item.entity.js';
import { PurchaseOrder } from './purchase-order.entity.js';
import { quantityTransformer } from '../../common/utils/quantity.transformer.js';
let PurchaseOrderItem = class PurchaseOrderItem {
    id;
    companyId;
    purchaseOrderId;
    order;
    catalogItemId;
    catalogItem;
    productId;
    product;
    productName;
    quantity;
    baseQuantity;
    unitLabel;
    unitType;
    unitPrice;
    subtotal;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], PurchaseOrderItem.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], PurchaseOrderItem.prototype, "companyId", void 0);
__decorate([
    Column({ name: 'purchase_order_id', type: 'uuid' }),
    __metadata("design:type", String)
], PurchaseOrderItem.prototype, "purchaseOrderId", void 0);
__decorate([
    ManyToOne(() => PurchaseOrder, (order) => order.items, {
        onDelete: 'CASCADE',
    }),
    JoinColumn({ name: 'purchase_order_id' }),
    __metadata("design:type", Object)
], PurchaseOrderItem.prototype, "order", void 0);
__decorate([
    Column({ name: 'catalog_item_id', type: 'uuid' }),
    __metadata("design:type", String)
], PurchaseOrderItem.prototype, "catalogItemId", void 0);
__decorate([
    ManyToOne(() => SupplierCatalogItem, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'catalog_item_id' }),
    __metadata("design:type", SupplierCatalogItem)
], PurchaseOrderItem.prototype, "catalogItem", void 0);
__decorate([
    Column({ name: 'product_id', type: 'uuid' }),
    __metadata("design:type", String)
], PurchaseOrderItem.prototype, "productId", void 0);
__decorate([
    ManyToOne(() => Product, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'product_id' }),
    __metadata("design:type", Product)
], PurchaseOrderItem.prototype, "product", void 0);
__decorate([
    Column({ name: 'product_name', type: 'varchar', length: 160 }),
    __metadata("design:type", String)
], PurchaseOrderItem.prototype, "productName", void 0);
__decorate([
    Column({ type: 'numeric', precision: 14, scale: 3, transformer: quantityTransformer }),
    __metadata("design:type", Number)
], PurchaseOrderItem.prototype, "quantity", void 0);
__decorate([
    Column({ name: 'base_quantity', type: 'numeric', precision: 14, scale: 3, transformer: quantityTransformer }),
    __metadata("design:type", Number)
], PurchaseOrderItem.prototype, "baseQuantity", void 0);
__decorate([
    Column({ name: 'unit_label', type: 'varchar', length: 40, default: 'pce' }),
    __metadata("design:type", String)
], PurchaseOrderItem.prototype, "unitLabel", void 0);
__decorate([
    Column({ name: 'unit_type', type: 'varchar', length: 4, default: 'BASE' }),
    __metadata("design:type", String)
], PurchaseOrderItem.prototype, "unitType", void 0);
__decorate([
    Column({ name: 'unit_price', type: 'numeric', precision: 14, scale: 2 }),
    __metadata("design:type", String)
], PurchaseOrderItem.prototype, "unitPrice", void 0);
__decorate([
    Column({ type: 'numeric', precision: 16, scale: 2 }),
    __metadata("design:type", String)
], PurchaseOrderItem.prototype, "subtotal", void 0);
PurchaseOrderItem = __decorate([
    Entity({ name: 'purchase_order_items' })
], PurchaseOrderItem);
export { PurchaseOrderItem };
//# sourceMappingURL=purchase-order-item.entity.js.map