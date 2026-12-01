var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn, } from 'typeorm';
let Supplier = class Supplier {
    id;
    companyId;
    name;
    email;
    phone;
    address;
    fiscalNumber;
    paymentTerms;
    usualLeadTimeDays;
    isActive;
    createdAt;
    updatedAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], Supplier.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], Supplier.prototype, "companyId", void 0);
__decorate([
    Column({ type: 'varchar', length: 160 }),
    __metadata("design:type", String)
], Supplier.prototype, "name", void 0);
__decorate([
    Column({ type: 'varchar', length: 254, nullable: true }),
    __metadata("design:type", Object)
], Supplier.prototype, "email", void 0);
__decorate([
    Column({ type: 'varchar', length: 40, nullable: true }),
    __metadata("design:type", Object)
], Supplier.prototype, "phone", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Supplier.prototype, "address", void 0);
__decorate([
    Column({ name: 'fiscal_number', type: 'varchar', length: 80, nullable: true }),
    __metadata("design:type", Object)
], Supplier.prototype, "fiscalNumber", void 0);
__decorate([
    Column({ name: 'payment_terms', type: 'varchar', length: 160, nullable: true }),
    __metadata("design:type", Object)
], Supplier.prototype, "paymentTerms", void 0);
__decorate([
    Column({ name: 'usual_lead_time_days', type: 'integer', nullable: true }),
    __metadata("design:type", Object)
], Supplier.prototype, "usualLeadTimeDays", void 0);
__decorate([
    Column({ name: 'is_active', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], Supplier.prototype, "isActive", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Supplier.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Supplier.prototype, "updatedAt", void 0);
Supplier = __decorate([
    Entity({ name: 'suppliers' })
], Supplier);
export { Supplier };
//# sourceMappingURL=supplier.entity.js.map