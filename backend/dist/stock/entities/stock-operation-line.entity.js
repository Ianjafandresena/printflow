var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, } from 'typeorm';
import { quantityTransformer } from '../../common/utils/quantity.transformer.js';
import { Product } from '../../products/entities/product.entity.js';
import { StockOperation } from './stock-operation.entity.js';
let StockOperationLine = class StockOperationLine {
    id;
    companyId;
    operationId;
    operation;
    productId;
    product;
    quantity;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], StockOperationLine.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockOperationLine.prototype, "companyId", void 0);
__decorate([
    Column({ name: 'operation_id', type: 'uuid' }),
    __metadata("design:type", String)
], StockOperationLine.prototype, "operationId", void 0);
__decorate([
    ManyToOne(() => StockOperation, (operation) => operation.lines, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'operation_id' }),
    __metadata("design:type", Object)
], StockOperationLine.prototype, "operation", void 0);
__decorate([
    Column({ name: 'product_id', type: 'uuid' }),
    __metadata("design:type", String)
], StockOperationLine.prototype, "productId", void 0);
__decorate([
    ManyToOne(() => Product, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'product_id' }),
    __metadata("design:type", Object)
], StockOperationLine.prototype, "product", void 0);
__decorate([
    Column({
        type: 'numeric',
        precision: 14,
        scale: 3,
        transformer: quantityTransformer,
    }),
    __metadata("design:type", Number)
], StockOperationLine.prototype, "quantity", void 0);
StockOperationLine = __decorate([
    Entity({ name: 'stock_operation_lines' }),
    Index('stock_operation_lines_company_operation_product_unique', ['companyId', 'operationId', 'productId'], {
        unique: true,
        where: '"company_id" IS NOT NULL',
    }),
    Index('stock_operation_lines_legacy_operation_product_unique', ['operationId', 'productId'], {
        unique: true,
        where: '"company_id" IS NULL',
    })
], StockOperationLine);
export { StockOperationLine };
//# sourceMappingURL=stock-operation-line.entity.js.map