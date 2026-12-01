var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Transform } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString, IsUUID, Max, MaxLength, Min, } from 'class-validator';
import { SupplierAvailabilityStatus } from '../supplier-availability-status.enum.js';
export class CatalogItemDto {
    productId;
    unitPrice;
    packageName;
    packageQuantity;
    packagePrice;
    availableQuantity;
    minimumOrderQuantity;
    availabilityStatus;
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], CatalogItemDto.prototype, "productId", void 0);
__decorate([
    Transform(({ value }) => value == null || value === '' ? null : Number(value)),
    IsOptional(),
    IsNumber({ maxDecimalPlaces: 2 }),
    Min(0.01),
    __metadata("design:type", Object)
], CatalogItemDto.prototype, "unitPrice", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(40),
    __metadata("design:type", Object)
], CatalogItemDto.prototype, "packageName", void 0);
__decorate([
    IsOptional(),
    Transform(({ value }) => value == null || value === '' ? null : Number(value)),
    IsNumber({ maxDecimalPlaces: 3 }),
    Min(0.001),
    Max(100000000),
    __metadata("design:type", Object)
], CatalogItemDto.prototype, "packageQuantity", void 0);
__decorate([
    IsOptional(),
    Transform(({ value }) => value == null || value === '' ? null : Number(value)),
    IsNumber({ maxDecimalPlaces: 2 }),
    Min(0.01),
    Max(999999999999),
    __metadata("design:type", Object)
], CatalogItemDto.prototype, "packagePrice", void 0);
__decorate([
    IsOptional(),
    Transform(({ value }) => value == null || value === '' ? null : Number(value)),
    IsNumber({ maxDecimalPlaces: 3 }),
    Min(0),
    Max(100000000),
    __metadata("design:type", Object)
], CatalogItemDto.prototype, "availableQuantity", void 0);
__decorate([
    IsOptional(),
    Transform(({ value }) => value == null || value === '' ? null : Number(value)),
    IsNumber({ maxDecimalPlaces: 3 }),
    Min(0.001),
    Max(100000000),
    __metadata("design:type", Object)
], CatalogItemDto.prototype, "minimumOrderQuantity", void 0);
__decorate([
    IsOptional(),
    IsEnum(SupplierAvailabilityStatus),
    __metadata("design:type", String)
], CatalogItemDto.prototype, "availabilityStatus", void 0);
//# sourceMappingURL=catalog-item.dto.js.map