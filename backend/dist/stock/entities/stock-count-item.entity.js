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
import { StockCount } from './stock-count.entity.js';
import { quantityTransformer } from '../../common/utils/quantity.transformer.js';
let StockCountItem = class StockCountItem {
    id;
    companyId;
    countId;
    count;
    productId;
    product;
    expectedQuantity;
    countedQuantity;
    quantityChange;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], StockCountItem.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockCountItem.prototype, "companyId", void 0);
__decorate([
    Column({ name: 'count_id', type: 'uuid' }),
    __metadata("design:type", String)
], StockCountItem.prototype, "countId", void 0);
__decorate([
    ManyToOne(() => StockCount, (count) => count.items, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'count_id' }),
    __metadata("design:type", Object)
], StockCountItem.prototype, "count", void 0);
__decorate([
    Column({ name: 'product_id', type: 'uuid' }),
    __metadata("design:type", String)
], StockCountItem.prototype, "productId", void 0);
__decorate([
    ManyToOne(() => Product, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'product_id' }),
    __metadata("design:type", Object)
], StockCountItem.prototype, "product", void 0);
__decorate([
    Column({
        name: 'expected_quantity',
        type: 'numeric',
        precision: 14,
        scale: 3,
        transformer: quantityTransformer,
    }),
    __metadata("design:type", Number)
], StockCountItem.prototype, "expectedQuantity", void 0);
__decorate([
    Column({
        name: 'counted_quantity',
        type: 'numeric',
        precision: 14,
        scale: 3,
        nullable: true,
        transformer: quantityTransformer,
    }),
    __metadata("design:type", Object)
], StockCountItem.prototype, "countedQuantity", void 0);
__decorate([
    Column({
        name: 'quantity_change',
        type: 'numeric',
        precision: 14,
        scale: 3,
        nullable: true,
        transformer: quantityTransformer,
    }),
    __metadata("design:type", Object)
], StockCountItem.prototype, "quantityChange", void 0);
StockCountItem = __decorate([
    Entity({ name: 'stock_count_items' }),
    Index('stock_count_items_count_product_unique', ['countId', 'productId'], {
        unique: true,
    })
], StockCountItem);
export { StockCountItem };
//# sourceMappingURL=stock-count-item.entity.js.map