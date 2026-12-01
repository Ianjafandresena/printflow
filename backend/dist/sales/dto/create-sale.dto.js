var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsEnum, IsIn, IsOptional, IsNumber, IsString, IsUUID, Max, MaxLength, Min, ValidateNested, } from 'class-validator';
import { PaymentMethod } from '../sale-status.enum.js';
export class SaleLineDto {
    productId;
    quantity;
    unitType;
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], SaleLineDto.prototype, "productId", void 0);
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 3 }),
    Min(0.001),
    Max(100000),
    __metadata("design:type", Number)
], SaleLineDto.prototype, "quantity", void 0);
__decorate([
    IsOptional(),
    IsIn(['BASE', 'PACK']),
    __metadata("design:type", String)
], SaleLineDto.prototype, "unitType", void 0);
export class CreateSaleDto {
    idempotencyKey;
    items;
    paymentMethod;
    customerName;
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], CreateSaleDto.prototype, "idempotencyKey", void 0);
__decorate([
    IsArray(),
    ArrayMinSize(1),
    ValidateNested({ each: true }),
    Type(() => SaleLineDto),
    __metadata("design:type", Array)
], CreateSaleDto.prototype, "items", void 0);
__decorate([
    IsEnum(PaymentMethod),
    __metadata("design:type", String)
], CreateSaleDto.prototype, "paymentMethod", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(160),
    __metadata("design:type", Object)
], CreateSaleDto.prototype, "customerName", void 0);
//# sourceMappingURL=create-sale.dto.js.map