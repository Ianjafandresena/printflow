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
let StockLocation = class StockLocation {
    id;
    companyId;
    name;
    isDefault;
    isActive;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], StockLocation.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockLocation.prototype, "companyId", void 0);
__decorate([
    Column({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], StockLocation.prototype, "name", void 0);
__decorate([
    Column({ name: 'is_default', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], StockLocation.prototype, "isDefault", void 0);
__decorate([
    Column({ name: 'is_active', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], StockLocation.prototype, "isActive", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], StockLocation.prototype, "createdAt", void 0);
StockLocation = __decorate([
    Entity({ name: 'stock_locations' }),
    Index('stock_locations_company_name_unique', ['companyId', 'name'], {
        unique: true,
        where: '"company_id" IS NOT NULL',
    }),
    Index('stock_locations_legacy_name_unique', ['name'], {
        unique: true,
        where: '"company_id" IS NULL',
    }),
    Index('stock_locations_company_id_id_unique', ['companyId', 'id'], {
        unique: true,
    })
], StockLocation);
export { StockLocation };
//# sourceMappingURL=stock-location.entity.js.map