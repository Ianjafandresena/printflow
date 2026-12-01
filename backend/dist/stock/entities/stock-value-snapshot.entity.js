var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, } from 'typeorm';
let StockValueSnapshot = class StockValueSnapshot {
    id;
    companyId;
    operationId;
    locationId;
    stockValue;
    unknownCostCount;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], StockValueSnapshot.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockValueSnapshot.prototype, "companyId", void 0);
__decorate([
    Column({ name: 'operation_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockValueSnapshot.prototype, "operationId", void 0);
__decorate([
    Column({ name: 'location_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockValueSnapshot.prototype, "locationId", void 0);
__decorate([
    Column({ name: 'stock_value', type: 'numeric', precision: 18, scale: 2, nullable: true }),
    __metadata("design:type", Object)
], StockValueSnapshot.prototype, "stockValue", void 0);
__decorate([
    Column({ name: 'unknown_cost_count', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], StockValueSnapshot.prototype, "unknownCostCount", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], StockValueSnapshot.prototype, "createdAt", void 0);
StockValueSnapshot = __decorate([
    Entity({ name: 'stock_value_snapshots' }),
    Index('stock_value_snapshots_company_created_idx', ['companyId', 'createdAt'])
], StockValueSnapshot);
export { StockValueSnapshot };
//# sourceMappingURL=stock-value-snapshot.entity.js.map