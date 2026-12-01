var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { Product } from './product.entity.js';
import { StockLocation } from '../../stock/entities/stock-location.entity.js';
import { StockOperation } from '../../stock/entities/stock-operation.entity.js';
import { quantityTransformer } from '../../common/utils/quantity.transformer.js';
let StockMovement = class StockMovement {
    id;
    companyId;
    operationId;
    operation;
    locationId;
    location;
    productId;
    product;
    type;
    quantityChange;
    stockBefore;
    stockAfter;
    unitCost;
    reference;
    reason;
    createdById;
    createdByMembershipId;
    createdBy;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], StockMovement.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], StockMovement.prototype, "companyId", void 0);
__decorate([
    Column({ name: 'operation_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockMovement.prototype, "operationId", void 0);
__decorate([
    ManyToOne(() => StockOperation, { onDelete: 'RESTRICT', nullable: true }),
    JoinColumn({ name: 'operation_id' }),
    __metadata("design:type", Object)
], StockMovement.prototype, "operation", void 0);
__decorate([
    Column({ name: 'location_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockMovement.prototype, "locationId", void 0);
__decorate([
    ManyToOne(() => StockLocation, { onDelete: 'RESTRICT', nullable: true }),
    JoinColumn({ name: 'location_id' }),
    __metadata("design:type", Object)
], StockMovement.prototype, "location", void 0);
__decorate([
    Column({ name: 'product_id', type: 'uuid' }),
    __metadata("design:type", String)
], StockMovement.prototype, "productId", void 0);
__decorate([
    ManyToOne(() => Product, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'product_id' }),
    __metadata("design:type", Object)
], StockMovement.prototype, "product", void 0);
__decorate([
    Column({ type: 'varchar', length: 20 }),
    __metadata("design:type", String)
], StockMovement.prototype, "type", void 0);
__decorate([
    Column({ name: 'quantity_change', type: 'numeric', precision: 14, scale: 3, transformer: quantityTransformer }),
    __metadata("design:type", Number)
], StockMovement.prototype, "quantityChange", void 0);
__decorate([
    Column({ name: 'stock_before', type: 'numeric', precision: 14, scale: 3, transformer: quantityTransformer }),
    __metadata("design:type", Number)
], StockMovement.prototype, "stockBefore", void 0);
__decorate([
    Column({ name: 'stock_after', type: 'numeric', precision: 14, scale: 3, transformer: quantityTransformer }),
    __metadata("design:type", Number)
], StockMovement.prototype, "stockAfter", void 0);
__decorate([
    Column({ name: 'unit_cost', type: 'numeric', precision: 14, scale: 2, nullable: true }),
    __metadata("design:type", Object)
], StockMovement.prototype, "unitCost", void 0);
__decorate([
    Column({ type: 'varchar', length: 80, nullable: true }),
    __metadata("design:type", Object)
], StockMovement.prototype, "reference", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], StockMovement.prototype, "reason", void 0);
__decorate([
    Column({ name: 'created_by_id', type: 'uuid' }),
    __metadata("design:type", String)
], StockMovement.prototype, "createdById", void 0);
__decorate([
    Column({
        name: 'created_by_membership_id',
        type: 'uuid',
        nullable: true,
        select: false,
    }),
    __metadata("design:type", Object)
], StockMovement.prototype, "createdByMembershipId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'created_by_id' }),
    __metadata("design:type", Object)
], StockMovement.prototype, "createdBy", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], StockMovement.prototype, "createdAt", void 0);
StockMovement = __decorate([
    Entity({ name: 'stock_movements' }),
    Index('stock_movements_product_created_idx', ['productId', 'createdAt'])
], StockMovement);
export { StockMovement };
//# sourceMappingURL=stock-movement.entity.js.map