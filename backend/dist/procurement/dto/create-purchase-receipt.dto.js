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
import { ArrayMinSize, IsArray, IsBoolean, IsDateString, IsIn, IsNumber, IsOptional, IsString, IsUUID, Max, MaxLength, Min, ValidateNested, } from 'class-validator';
import { PurchaseReceiptStatus } from '../purchase-receipt-status.enum.js';
export class PurchaseReceiptLineDto {
    purchaseOrderItemId;
    acceptedQuantity;
    rejectedQuantity;
    observations;
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], PurchaseReceiptLineDto.prototype, "purchaseOrderItemId", void 0);
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 3 }),
    Min(0),
    Max(100000000),
    __metadata("design:type", Number)
], PurchaseReceiptLineDto.prototype, "acceptedQuantity", void 0);
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 3 }),
    Min(0),
    Max(100000000),
    __metadata("design:type", Number)
], PurchaseReceiptLineDto.prototype, "rejectedQuantity", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(2000),
    __metadata("design:type", Object)
], PurchaseReceiptLineDto.prototype, "observations", void 0);
export class CreatePurchaseReceiptDto {
    receivedAt;
    deliveryNote;
    observations;
    excessAuthorized;
    items;
}
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], CreatePurchaseReceiptDto.prototype, "receivedAt", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(120),
    __metadata("design:type", Object)
], CreatePurchaseReceiptDto.prototype, "deliveryNote", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(4000),
    __metadata("design:type", Object)
], CreatePurchaseReceiptDto.prototype, "observations", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], CreatePurchaseReceiptDto.prototype, "excessAuthorized", void 0);
__decorate([
    IsArray(),
    ArrayMinSize(1),
    ValidateNested({ each: true }),
    Type(() => PurchaseReceiptLineDto),
    __metadata("design:type", Array)
], CreatePurchaseReceiptDto.prototype, "items", void 0);
export class UpdatePurchaseReceiptDto {
    status;
}
__decorate([
    IsString(),
    IsIn([PurchaseReceiptStatus.VALIDATED, PurchaseReceiptStatus.CANCELLED]),
    __metadata("design:type", String)
], UpdatePurchaseReceiptDto.prototype, "status", void 0);
//# sourceMappingURL=create-purchase-receipt.dto.js.map