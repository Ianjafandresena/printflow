var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Transform, Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsIn, IsNumber, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength, ValidateNested, } from 'class-validator';
const trim = ({ value }) => typeof value === 'string' ? value.trim() : value;
export class StockOperationLineDto {
    productId;
    quantity;
    unitCost;
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], StockOperationLineDto.prototype, "productId", void 0);
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 3 }),
    Min(0.001),
    Max(100000000),
    __metadata("design:type", Number)
], StockOperationLineDto.prototype, "quantity", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }),
    Min(0),
    Max(999999999999),
    __metadata("design:type", Number)
], StockOperationLineDto.prototype, "unitCost", void 0);
export class CreateStockEntryDto {
    locationId;
    type;
    reason;
    reference;
    comment;
    idempotencyKey;
    items;
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], CreateStockEntryDto.prototype, "locationId", void 0);
__decorate([
    IsIn(['MANUAL_ENTRY', 'CUSTOMER_RETURN']),
    __metadata("design:type", String)
], CreateStockEntryDto.prototype, "type", void 0);
__decorate([
    Transform(trim),
    IsString(),
    MinLength(3),
    MaxLength(100),
    __metadata("design:type", String)
], CreateStockEntryDto.prototype, "reason", void 0);
__decorate([
    IsOptional(),
    Transform(trim),
    IsString(),
    MaxLength(80),
    __metadata("design:type", String)
], CreateStockEntryDto.prototype, "reference", void 0);
__decorate([
    IsOptional(),
    Transform(trim),
    IsString(),
    MaxLength(1000),
    __metadata("design:type", String)
], CreateStockEntryDto.prototype, "comment", void 0);
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], CreateStockEntryDto.prototype, "idempotencyKey", void 0);
__decorate([
    IsArray(),
    ArrayMinSize(1),
    ValidateNested({ each: true }),
    Type(() => StockOperationLineDto),
    __metadata("design:type", Array)
], CreateStockEntryDto.prototype, "items", void 0);
export class CreateStockExitDto {
    locationId;
    type;
    reason;
    destination;
    reference;
    comment;
    sourceId;
    supplierId;
    purchaseReceiptId;
    idempotencyKey;
    items;
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], CreateStockExitDto.prototype, "locationId", void 0);
__decorate([
    IsIn([
        'INTERNAL_CONSUMPTION',
        'PRODUCTION_CONSUMPTION',
        'LOSS',
        'EXPIRY',
        'SUPPLIER_RETURN',
        'OTHER',
    ]),
    __metadata("design:type", String)
], CreateStockExitDto.prototype, "type", void 0);
__decorate([
    Transform(trim),
    IsString(),
    MinLength(3),
    MaxLength(100),
    __metadata("design:type", String)
], CreateStockExitDto.prototype, "reason", void 0);
__decorate([
    IsOptional(),
    Transform(trim),
    IsString(),
    MaxLength(160),
    __metadata("design:type", String)
], CreateStockExitDto.prototype, "destination", void 0);
__decorate([
    IsOptional(),
    Transform(trim),
    IsString(),
    MaxLength(80),
    __metadata("design:type", String)
], CreateStockExitDto.prototype, "reference", void 0);
__decorate([
    IsOptional(),
    Transform(trim),
    IsString(),
    MaxLength(1000),
    __metadata("design:type", String)
], CreateStockExitDto.prototype, "comment", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateStockExitDto.prototype, "sourceId", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateStockExitDto.prototype, "supplierId", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateStockExitDto.prototype, "purchaseReceiptId", void 0);
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], CreateStockExitDto.prototype, "idempotencyKey", void 0);
__decorate([
    IsArray(),
    ArrayMinSize(1),
    ValidateNested({ each: true }),
    Type(() => StockOperationLineDto),
    __metadata("design:type", Array)
], CreateStockExitDto.prototype, "items", void 0);
export class ReverseStockExitDto {
    reason;
    comment;
}
__decorate([
    Transform(trim),
    IsString(),
    MinLength(3),
    MaxLength(100),
    __metadata("design:type", String)
], ReverseStockExitDto.prototype, "reason", void 0);
__decorate([
    IsOptional(),
    Transform(trim),
    IsString(),
    MaxLength(1000),
    __metadata("design:type", String)
], ReverseStockExitDto.prototype, "comment", void 0);
export class CreateStockTransferDto {
    sourceLocationId;
    destinationLocationId;
    comment;
    idempotencyKey;
    items;
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], CreateStockTransferDto.prototype, "sourceLocationId", void 0);
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], CreateStockTransferDto.prototype, "destinationLocationId", void 0);
__decorate([
    IsOptional(),
    Transform(trim),
    IsString(),
    MaxLength(1000),
    __metadata("design:type", String)
], CreateStockTransferDto.prototype, "comment", void 0);
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], CreateStockTransferDto.prototype, "idempotencyKey", void 0);
__decorate([
    IsArray(),
    ArrayMinSize(1),
    ValidateNested({ each: true }),
    Type(() => StockOperationLineDto),
    __metadata("design:type", Array)
], CreateStockTransferDto.prototype, "items", void 0);
export class CreateStockLocationDto {
    name;
}
__decorate([
    Transform(trim),
    IsString(),
    MinLength(2),
    MaxLength(100),
    __metadata("design:type", String)
], CreateStockLocationDto.prototype, "name", void 0);
export class CreateStockCountDto {
    locationId;
    comment;
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], CreateStockCountDto.prototype, "locationId", void 0);
__decorate([
    IsOptional(),
    Transform(trim),
    IsString(),
    MaxLength(1000),
    __metadata("design:type", String)
], CreateStockCountDto.prototype, "comment", void 0);
export class UpdateStockCountDto {
    items;
}
__decorate([
    IsArray(),
    ArrayMinSize(1),
    ValidateNested({ each: true }),
    Type(() => StockCountLineDto),
    __metadata("design:type", Array)
], UpdateStockCountDto.prototype, "items", void 0);
export class StockCountLineDto {
    productId;
    countedQuantity;
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], StockCountLineDto.prototype, "productId", void 0);
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 3 }),
    Min(0),
    Max(100000000),
    __metadata("design:type", Number)
], StockCountLineDto.prototype, "countedQuantity", void 0);
//# sourceMappingURL=stock-operation.dto.js.map