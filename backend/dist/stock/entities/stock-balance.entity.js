var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn, } from 'typeorm';
import { quantityTransformer } from '../../common/utils/quantity.transformer.js';
let StockBalance = class StockBalance {
    id;
    companyId;
    locationId;
    productId;
    quantity;
    updatedAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], StockBalance.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockBalance.prototype, "companyId", void 0);
__decorate([
    Column({ name: 'location_id', type: 'uuid' }),
    __metadata("design:type", String)
], StockBalance.prototype, "locationId", void 0);
__decorate([
    Column({ name: 'product_id', type: 'uuid' }),
    __metadata("design:type", String)
], StockBalance.prototype, "productId", void 0);
__decorate([
    Column({
        type: 'numeric',
        precision: 14,
        scale: 3,
        default: 0,
        transformer: quantityTransformer,
    }),
    __metadata("design:type", Number)
], StockBalance.prototype, "quantity", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], StockBalance.prototype, "updatedAt", void 0);
StockBalance = __decorate([
    Entity({ name: 'stock_balances' }),
    Index('stock_balances_company_location_product_unique', [
        'companyId',
        'locationId',
        'productId',
    ], { unique: true, where: '"company_id" IS NOT NULL' }),
    Index('stock_balances_legacy_location_product_unique', [
        'locationId',
        'productId',
    ], { unique: true, where: '"company_id" IS NULL' })
], StockBalance);
export { StockBalance };
//# sourceMappingURL=stock-balance.entity.js.map