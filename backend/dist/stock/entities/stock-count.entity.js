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
import { StockCountItem } from './stock-count-item.entity.js';
import { StockLocation } from './stock-location.entity.js';
let StockCount = class StockCount {
    id;
    companyId;
    reference;
    locationId;
    location;
    status;
    comment;
    createdById;
    createdByMembershipId;
    validatedById;
    validatedByMembershipId;
    validatedAt;
    createdAt;
    items;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], StockCount.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockCount.prototype, "companyId", void 0);
__decorate([
    Column({ type: 'varchar', length: 80 }),
    __metadata("design:type", String)
], StockCount.prototype, "reference", void 0);
__decorate([
    Column({ name: 'location_id', type: 'uuid' }),
    __metadata("design:type", String)
], StockCount.prototype, "locationId", void 0);
__decorate([
    ManyToOne(() => StockLocation, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'location_id' }),
    __metadata("design:type", Object)
], StockCount.prototype, "location", void 0);
__decorate([
    Column({ type: 'varchar', length: 16, default: 'DRAFT' }),
    __metadata("design:type", String)
], StockCount.prototype, "status", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], StockCount.prototype, "comment", void 0);
__decorate([
    Column({ name: 'created_by_id', type: 'uuid' }),
    __metadata("design:type", String)
], StockCount.prototype, "createdById", void 0);
__decorate([
    Column({ name: 'created_by_membership_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockCount.prototype, "createdByMembershipId", void 0);
__decorate([
    Column({ name: 'validated_by_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockCount.prototype, "validatedById", void 0);
__decorate([
    Column({ name: 'validated_by_membership_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockCount.prototype, "validatedByMembershipId", void 0);
__decorate([
    Column({ name: 'validated_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], StockCount.prototype, "validatedAt", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], StockCount.prototype, "createdAt", void 0);
__decorate([
    OneToMany(() => StockCountItem, (item) => item.count),
    __metadata("design:type", Object)
], StockCount.prototype, "items", void 0);
StockCount = __decorate([
    Entity({ name: 'stock_counts' }),
    Index('stock_counts_company_reference_unique', ['companyId', 'reference'], {
        unique: true,
        where: '"company_id" IS NOT NULL',
    }),
    Index('stock_counts_company_location_created_idx', [
        'companyId',
        'locationId',
        'createdAt',
    ])
], StockCount);
export { StockCount };
//# sourceMappingURL=stock-count.entity.js.map