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
let PrintingRate = class PrintingRate {
    id;
    companyId;
    serviceType;
    paperFormat;
    colorMode;
    pricePerPage;
    isActive;
    createdAt;
    updatedAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], PrintingRate.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], PrintingRate.prototype, "companyId", void 0);
__decorate([
    Column({ name: 'service_type', type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], PrintingRate.prototype, "serviceType", void 0);
__decorate([
    Column({ name: 'paper_format', type: 'varchar', length: 40 }),
    __metadata("design:type", String)
], PrintingRate.prototype, "paperFormat", void 0);
__decorate([
    Column({ name: 'color_mode', type: 'varchar', length: 20 }),
    __metadata("design:type", String)
], PrintingRate.prototype, "colorMode", void 0);
__decorate([
    Column({ name: 'price_per_page', type: 'numeric', precision: 14, scale: 2 }),
    __metadata("design:type", String)
], PrintingRate.prototype, "pricePerPage", void 0);
__decorate([
    Column({ name: 'is_active', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], PrintingRate.prototype, "isActive", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PrintingRate.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PrintingRate.prototype, "updatedAt", void 0);
PrintingRate = __decorate([
    Entity({ name: 'printing_rates' }),
    Index('printing_rates_company_id_id_unique', ['companyId', 'id'], {
        unique: true,
    }),
    Index('printing_rates_company_id_idx', ['companyId', 'isActive']),
    Index('printing_rates_company_definition_unique', ['companyId', 'serviceType', 'paperFormat', 'colorMode'], { unique: true, where: '"company_id" IS NOT NULL' }),
    Index('printing_rates_legacy_definition_unique', ['serviceType', 'paperFormat', 'colorMode'], { unique: true, where: '"company_id" IS NULL' })
], PrintingRate);
export { PrintingRate };
//# sourceMappingURL=printing-rate.entity.js.map