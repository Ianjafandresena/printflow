var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn, } from 'typeorm';
import { Product } from '../../products/entities/product.entity.js';
import { Supplier } from './supplier.entity.js';
import { quantityTransformer } from '../../common/utils/quantity.transformer.js';
import { SupplierAvailabilityStatus } from '../supplier-availability-status.enum.js';
let SupplierCatalogItem = class SupplierCatalogItem {
    id;
    companyId;
    supplierId;
    supplier;
    productId;
    product;
    unitPrice;
    packageName;
    packageQuantity;
    packagePrice;
    availableQuantity;
    minimumOrderQuantity;
    availabilityStatus;
    updatedAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], SupplierCatalogItem.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], SupplierCatalogItem.prototype, "companyId", void 0);
__decorate([
    Column({ name: 'supplier_id', type: 'uuid' }),
    __metadata("design:type", String)
], SupplierCatalogItem.prototype, "supplierId", void 0);
__decorate([
    ManyToOne(() => Supplier, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'supplier_id' }),
    __metadata("design:type", Supplier)
], SupplierCatalogItem.prototype, "supplier", void 0);
__decorate([
    Column({ name: 'product_id', type: 'uuid' }),
    __metadata("design:type", String)
], SupplierCatalogItem.prototype, "productId", void 0);
__decorate([
    ManyToOne(() => Product, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'product_id' }),
    __metadata("design:type", Product)
], SupplierCatalogItem.prototype, "product", void 0);
__decorate([
    Column({ name: 'unit_price', type: 'numeric', precision: 14, scale: 2, nullable: true }),
    __metadata("design:type", Object)
], SupplierCatalogItem.prototype, "unitPrice", void 0);
__decorate([
    Column({ name: 'package_name', type: 'varchar', length: 40, nullable: true }),
    __metadata("design:type", Object)
], SupplierCatalogItem.prototype, "packageName", void 0);
__decorate([
    Column({ name: 'package_quantity', type: 'numeric', precision: 14, scale: 3, nullable: true, transformer: quantityTransformer }),
    __metadata("design:type", Object)
], SupplierCatalogItem.prototype, "packageQuantity", void 0);
__decorate([
    Column({ name: 'package_price', type: 'numeric', precision: 14, scale: 2, nullable: true }),
    __metadata("design:type", Object)
], SupplierCatalogItem.prototype, "packagePrice", void 0);
__decorate([
    Column({ name: 'available_quantity', type: 'numeric', precision: 14, scale: 3, nullable: true, transformer: quantityTransformer }),
    __metadata("design:type", Object)
], SupplierCatalogItem.prototype, "availableQuantity", void 0);
__decorate([
    Column({
        name: 'minimum_order_quantity',
        type: 'numeric',
        precision: 14,
        scale: 3,
        nullable: true,
        transformer: quantityTransformer,
    }),
    __metadata("design:type", Object)
], SupplierCatalogItem.prototype, "minimumOrderQuantity", void 0);
__decorate([
    Column({
        name: 'availability_status',
        type: 'varchar',
        length: 20,
        default: SupplierAvailabilityStatus.AVAILABLE,
    }),
    __metadata("design:type", String)
], SupplierCatalogItem.prototype, "availabilityStatus", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], SupplierCatalogItem.prototype, "updatedAt", void 0);
SupplierCatalogItem = __decorate([
    Entity({ name: 'supplier_catalog_items' }),
    Index('supplier_catalog_item_unique', ['supplierId', 'productId'], {
        unique: true,
    })
], SupplierCatalogItem);
export { SupplierCatalogItem };
//# sourceMappingURL=supplier-catalog-item.entity.js.map