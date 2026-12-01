var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, } from 'typeorm';
import { Product } from '../../products/entities/product.entity.js';
import { Sale } from './sale.entity.js';
import { quantityTransformer } from '../../common/utils/quantity.transformer.js';
let SaleItem = class SaleItem {
    id;
    companyId;
    saleId;
    sale;
    productId;
    product;
    productName;
    quantity;
    baseQuantity;
    unitLabel;
    unitPrice;
    unitCost;
    subtotal;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], SaleItem.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], SaleItem.prototype, "companyId", void 0);
__decorate([
    Column({ name: 'sale_id', type: 'uuid' }),
    __metadata("design:type", String)
], SaleItem.prototype, "saleId", void 0);
__decorate([
    ManyToOne(() => Sale, (sale) => sale.items, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'sale_id' }),
    __metadata("design:type", Object)
], SaleItem.prototype, "sale", void 0);
__decorate([
    Column({ name: 'product_id', type: 'uuid' }),
    __metadata("design:type", String)
], SaleItem.prototype, "productId", void 0);
__decorate([
    ManyToOne(() => Product, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'product_id' }),
    __metadata("design:type", Product)
], SaleItem.prototype, "product", void 0);
__decorate([
    Column({ name: 'product_name', type: 'varchar', length: 160 }),
    __metadata("design:type", String)
], SaleItem.prototype, "productName", void 0);
__decorate([
    Column({ type: 'numeric', precision: 14, scale: 3, transformer: quantityTransformer }),
    __metadata("design:type", Number)
], SaleItem.prototype, "quantity", void 0);
__decorate([
    Column({ name: 'base_quantity', type: 'numeric', precision: 14, scale: 3, transformer: quantityTransformer }),
    __metadata("design:type", Number)
], SaleItem.prototype, "baseQuantity", void 0);
__decorate([
    Column({ name: 'unit_label', type: 'varchar', length: 40, default: 'pce' }),
    __metadata("design:type", String)
], SaleItem.prototype, "unitLabel", void 0);
__decorate([
    Column({ name: 'unit_price', type: 'numeric', precision: 14, scale: 2 }),
    __metadata("design:type", String)
], SaleItem.prototype, "unitPrice", void 0);
__decorate([
    Column({ name: 'unit_cost', type: 'numeric', precision: 14, scale: 2, nullable: true }),
    __metadata("design:type", Object)
], SaleItem.prototype, "unitCost", void 0);
__decorate([
    Column({ type: 'numeric', precision: 16, scale: 2 }),
    __metadata("design:type", String)
], SaleItem.prototype, "subtotal", void 0);
SaleItem = __decorate([
    Entity({ name: 'sale_items' }),
    Index('sale_items_company_sale_idx', ['companyId', 'saleId'])
], SaleItem);
export { SaleItem };
//# sourceMappingURL=sale-item.entity.js.map