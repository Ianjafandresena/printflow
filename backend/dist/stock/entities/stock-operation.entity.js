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
import { StockOperationLine } from './stock-operation-line.entity.js';
import { StockLocation } from './stock-location.entity.js';
let StockOperation = class StockOperation {
    id;
    companyId;
    reference;
    type;
    status;
    idempotencyKey;
    sourceType;
    sourceId;
    sourceReference;
    sourceLocationId;
    destinationLocationId;
    destination;
    reason;
    comment;
    createdById;
    createdByMembershipId;
    reversedFromId;
    locationId;
    location;
    supplierId;
    purchaseReceiptId;
    validatedById;
    validatedByMembershipId;
    validatedAt;
    cancelledById;
    cancelledByMembershipId;
    cancelledAt;
    createdAt;
    lines;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], StockOperation.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "companyId", void 0);
__decorate([
    Column({ type: 'varchar', length: 80 }),
    __metadata("design:type", String)
], StockOperation.prototype, "reference", void 0);
__decorate([
    Column({ type: 'varchar', length: 32 }),
    __metadata("design:type", String)
], StockOperation.prototype, "type", void 0);
__decorate([
    Column({ type: 'varchar', length: 16, default: 'POSTED' }),
    __metadata("design:type", String)
], StockOperation.prototype, "status", void 0);
__decorate([
    Column({ name: 'idempotency_key', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "idempotencyKey", void 0);
__decorate([
    Column({ name: 'source_type', type: 'varchar', length: 40, nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "sourceType", void 0);
__decorate([
    Column({ name: 'source_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "sourceId", void 0);
__decorate([
    Column({ name: 'source_reference', type: 'varchar', length: 80, nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "sourceReference", void 0);
__decorate([
    Column({ name: 'source_location_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "sourceLocationId", void 0);
__decorate([
    Column({ name: 'destination_location_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "destinationLocationId", void 0);
__decorate([
    Column({ type: 'varchar', length: 160, nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "destination", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "reason", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "comment", void 0);
__decorate([
    Column({ name: 'created_by_id', type: 'uuid' }),
    __metadata("design:type", String)
], StockOperation.prototype, "createdById", void 0);
__decorate([
    Column({ name: 'created_by_membership_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "createdByMembershipId", void 0);
__decorate([
    Column({ name: 'reversed_from_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "reversedFromId", void 0);
__decorate([
    Column({ name: 'location_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "locationId", void 0);
__decorate([
    ManyToOne(() => StockLocation, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'location_id' }),
    __metadata("design:type", Object)
], StockOperation.prototype, "location", void 0);
__decorate([
    Column({ name: 'supplier_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "supplierId", void 0);
__decorate([
    Column({ name: 'purchase_receipt_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "purchaseReceiptId", void 0);
__decorate([
    Column({ name: 'validated_by_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "validatedById", void 0);
__decorate([
    Column({ name: 'validated_by_membership_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "validatedByMembershipId", void 0);
__decorate([
    Column({ name: 'validated_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "validatedAt", void 0);
__decorate([
    Column({ name: 'cancelled_by_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "cancelledById", void 0);
__decorate([
    Column({ name: 'cancelled_by_membership_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "cancelledByMembershipId", void 0);
__decorate([
    Column({ name: 'cancelled_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], StockOperation.prototype, "cancelledAt", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], StockOperation.prototype, "createdAt", void 0);
__decorate([
    OneToMany(() => StockOperationLine, (line) => line.operation),
    __metadata("design:type", Object)
], StockOperation.prototype, "lines", void 0);
StockOperation = __decorate([
    Entity({ name: 'stock_operations' }),
    Index('stock_operations_company_reference_unique', ['companyId', 'reference'], {
        unique: true,
        where: '"company_id" IS NOT NULL',
    }),
    Index('stock_operations_legacy_reference_unique', ['reference'], {
        unique: true,
        where: '"company_id" IS NULL',
    }),
    Index('stock_operations_company_id_id_unique', ['companyId', 'id'], {
        unique: true,
    }),
    Index('stock_operations_company_idempotency_unique', ['companyId', 'idempotencyKey'], {
        unique: true,
        where: '"company_id" IS NOT NULL AND "idempotency_key" IS NOT NULL',
    })
], StockOperation);
export { StockOperation };
//# sourceMappingURL=stock-operation.entity.js.map