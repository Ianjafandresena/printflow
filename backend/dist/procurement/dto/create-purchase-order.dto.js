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
import { ArrayMinSize, IsArray, IsDateString, IsIn, IsNumber, IsOptional, IsUUID, Max, Min, ValidateNested, } from 'class-validator';
export class PurchaseOrderLineDto {
    catalogItemId;
    quantity;
    unitPrice;
    unitType;
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], PurchaseOrderLineDto.prototype, "catalogItemId", void 0);
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 3 }),
    Min(0.001),
    Max(100000),
    __metadata("design:type", Number)
], PurchaseOrderLineDto.prototype, "quantity", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }),
    Min(0.01),
    Max(999999999999),
    __metadata("design:type", Number)
], PurchaseOrderLineDto.prototype, "unitPrice", void 0);
__decorate([
    IsOptional(),
    IsIn(['BASE', 'PACK']),
    __metadata("design:type", String)
], PurchaseOrderLineDto.prototype, "unitType", void 0);
export class CreatePurchaseOrderDto {
    supplierId;
    expectedDeliveryDate;
    items;
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], CreatePurchaseOrderDto.prototype, "supplierId", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", Object)
], CreatePurchaseOrderDto.prototype, "expectedDeliveryDate", void 0);
__decorate([
    IsArray(),
    ArrayMinSize(1),
    ValidateNested({ each: true }),
    Type(() => PurchaseOrderLineDto),
    __metadata("design:type", Array)
], CreatePurchaseOrderDto.prototype, "items", void 0);
//# sourceMappingURL=create-purchase-order.dto.js.map