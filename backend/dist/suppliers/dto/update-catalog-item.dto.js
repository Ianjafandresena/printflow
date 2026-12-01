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
import { IsEnum, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { SupplierAvailabilityStatus } from '../supplier-availability-status.enum.js';
export class UpdateCatalogItemDto {
    unitPrice;
    packageName;
    packageQuantity;
    packagePrice;
    availableQuantity;
    minimumOrderQuantity;
    availabilityStatus;
}
__decorate([
    IsOptional(),
    Transform(({ value }) => value == null || value === '' ? null : Number(value)),
    IsNumber({ maxDecimalPlaces: 2 }),
    Min(0.01),
    __metadata("design:type", Object)
], UpdateCatalogItemDto.prototype, "unitPrice", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(40),
    __metadata("design:type", Object)
], UpdateCatalogItemDto.prototype, "packageName", void 0);
__decorate([
    IsOptional(),
    Transform(({ value }) => value == null || value === '' ? null : Number(value)),
    IsNumber({ maxDecimalPlaces: 3 }),
    Min(0.001),
    Max(100000000),
    __metadata("design:type", Object)
], UpdateCatalogItemDto.prototype, "packageQuantity", void 0);
__decorate([
    IsOptional(),
    Transform(({ value }) => value == null || value === '' ? null : Number(value)),
    IsNumber({ maxDecimalPlaces: 2 }),
    Min(0.01),
    Max(999999999999),
    __metadata("design:type", Object)
], UpdateCatalogItemDto.prototype, "packagePrice", void 0);
__decorate([
    IsOptional(),
    Transform(({ value }) => value == null || value === '' ? null : Number(value)),
    IsNumber({ maxDecimalPlaces: 3 }),
    Min(0),
    Max(100000000),
    __metadata("design:type", Object)
], UpdateCatalogItemDto.prototype, "availableQuantity", void 0);
__decorate([
    IsOptional(),
    Transform(({ value }) => value == null || value === '' ? null : Number(value)),
    IsNumber({ maxDecimalPlaces: 3 }),
    Min(0.001),
    Max(100000000),
    __metadata("design:type", Object)
], UpdateCatalogItemDto.prototype, "minimumOrderQuantity", void 0);
__decorate([
    IsOptional(),
    IsEnum(SupplierAvailabilityStatus),
    __metadata("design:type", String)
], UpdateCatalogItemDto.prototype, "availabilityStatus", void 0);
//# sourceMappingURL=update-catalog-item.dto.js.map