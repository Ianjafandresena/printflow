var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn, Column, } from 'typeorm';
let ProductCategory = class ProductCategory {
    id;
    companyId;
    name;
    createdAt;
    updatedAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], ProductCategory.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], ProductCategory.prototype, "companyId", void 0);
__decorate([
    Column({ type: 'varchar', length: 80 }),
    __metadata("design:type", String)
], ProductCategory.prototype, "name", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], ProductCategory.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], ProductCategory.prototype, "updatedAt", void 0);
ProductCategory = __decorate([
    Entity({ name: 'product_categories' }),
    Index('product_categories_name_unique', ['name'], { unique: true }),
    Index('product_categories_company_id_id_unique', ['companyId', 'id'], {
        unique: true,
    }),
    Index('product_categories_company_name_unique', ['companyId', 'name'], {
        unique: true,
    })
], ProductCategory);
export { ProductCategory };
//# sourceMappingURL=product-category.entity.js.map