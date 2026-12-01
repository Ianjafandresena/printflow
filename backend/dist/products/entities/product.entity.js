var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn, } from 'typeorm';
import { quantityTransformer } from '../../common/utils/quantity.transformer.js';
let Product = class Product {
    id;
    companyId;
    sku;
    name;
    category;
    unitCode;
    packageName;
    packageQuantity;
    packagePrice;
    description;
    imageDataUrl;
    unitPrice;
    isStockTracked;
    averageCost;
    stockQuantity;
    minimumStock;
    maximumStock;
    isActive;
    createdAt;
    updatedAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], Product.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], Product.prototype, "companyId", void 0);
__decorate([
    Column({ type: 'varchar', length: 60 }),
    __metadata("design:type", String)
], Product.prototype, "sku", void 0);
__decorate([
    Column({ type: 'varchar', length: 160 }),
    __metadata("design:type", String)
], Product.prototype, "name", void 0);
__decorate([
    Column({ type: 'varchar', length: 80, nullable: true }),
    __metadata("design:type", Object)
], Product.prototype, "category", void 0);
__decorate([
    Column({ name: 'unit_code', type: 'varchar', length: 10, default: 'PCE' }),
    __metadata("design:type", String)
], Product.prototype, "unitCode", void 0);
__decorate([
    Column({ name: 'package_name', type: 'varchar', length: 40, nullable: true }),
    __metadata("design:type", Object)
], Product.prototype, "packageName", void 0);
__decorate([
    Column({
        name: 'package_quantity',
        type: 'numeric',
        precision: 14,
        scale: 3,
        nullable: true,
        transformer: quantityTransformer,
    }),
    __metadata("design:type", Object)
], Product.prototype, "packageQuantity", void 0);
__decorate([
    Column({
        name: 'package_price',
        type: 'numeric',
        precision: 14,
        scale: 2,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Product.prototype, "packagePrice", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Product.prototype, "description", void 0);
__decorate([
    Column({ name: 'image_data_url', type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Product.prototype, "imageDataUrl", void 0);
__decorate([
    Column({ name: 'unit_price', type: 'numeric', precision: 14, scale: 2 }),
    __metadata("design:type", String)
], Product.prototype, "unitPrice", void 0);
__decorate([
    Column({ name: 'is_stock_tracked', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], Product.prototype, "isStockTracked", void 0);
__decorate([
    Column({ name: 'average_cost', type: 'numeric', precision: 14, scale: 2, nullable: true }),
    __metadata("design:type", Object)
], Product.prototype, "averageCost", void 0);
__decorate([
    Column({
        name: 'stock_quantity',
        type: 'numeric',
        precision: 14,
        scale: 3,
        default: 0,
        transformer: quantityTransformer,
    }),
    __metadata("design:type", Number)
], Product.prototype, "stockQuantity", void 0);
__decorate([
    Column({
        name: 'minimum_stock',
        type: 'numeric',
        precision: 14,
        scale: 3,
        default: 0,
        transformer: quantityTransformer,
    }),
    __metadata("design:type", Number)
], Product.prototype, "minimumStock", void 0);
__decorate([
    Column({
        name: 'maximum_stock',
        type: 'numeric',
        precision: 14,
        scale: 3,
        nullable: true,
        transformer: quantityTransformer,
    }),
    __metadata("design:type", Object)
], Product.prototype, "maximumStock", void 0);
__decorate([
    Column({ name: 'is_active', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], Product.prototype, "isActive", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Product.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Product.prototype, "updatedAt", void 0);
Product = __decorate([
    Entity({ name: 'products' }),
    Index('products_company_id_id_unique', ['companyId', 'id'], { unique: true }),
    Index('products_company_sku_unique', ['companyId', 'sku'], { unique: true }),
    Index('products_legacy_sku_unique', ['sku'], {
        unique: true,
        where: '"company_id" IS NULL',
    })
], Product);
export { Product };
//# sourceMappingURL=product.entity.js.map