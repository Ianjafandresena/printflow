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
import { IsIn, IsNumber, IsOptional, IsBoolean, IsString, Matches, Max, MaxLength, Min, MinLength, ValidateIf, } from 'class-validator';
import { PRODUCT_UNITS } from '../product-unit.js';
export class CreateProductDto {
    sku;
    name;
    unitCode;
    packageName;
    packageQuantity;
    packagePrice;
    category;
    description;
    imageDataUrl;
    unitPrice;
    isStockTracked;
    averageCost;
    stockQuantity;
    minimumStock;
    maximumStock;
}
__decorate([
    Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value)),
    IsString(),
    MinLength(1),
    MaxLength(60),
    __metadata("design:type", String)
], CreateProductDto.prototype, "sku", void 0);
__decorate([
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString(),
    MinLength(1),
    MaxLength(160),
    __metadata("design:type", String)
], CreateProductDto.prototype, "name", void 0);
__decorate([
    IsString(),
    IsIn(PRODUCT_UNITS),
    __metadata("design:type", String)
], CreateProductDto.prototype, "unitCode", void 0);
__decorate([
    IsOptional(),
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString(),
    MaxLength(40),
    __metadata("design:type", Object)
], CreateProductDto.prototype, "packageName", void 0);
__decorate([
    IsOptional(),
    Transform(({ value }) => value == null ? value : Number(value)),
    IsNumber({ maxDecimalPlaces: 3 }),
    Min(0.001),
    Max(100000000),
    __metadata("design:type", Object)
], CreateProductDto.prototype, "packageQuantity", void 0);
__decorate([
    IsOptional(),
    Transform(({ value }) => value == null ? value : Number(value)),
    IsNumber({ maxDecimalPlaces: 2 }),
    Min(0.01),
    Max(999999999999),
    __metadata("design:type", Object)
], CreateProductDto.prototype, "packagePrice", void 0);
__decorate([
    IsOptional(),
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString(),
    MaxLength(80),
    __metadata("design:type", Object)
], CreateProductDto.prototype, "category", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(2000),
    __metadata("design:type", Object)
], CreateProductDto.prototype, "description", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(1_400_000),
    Matches(/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/),
    __metadata("design:type", Object)
], CreateProductDto.prototype, "imageDataUrl", void 0);
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }),
    Min(0.01),
    Max(999999999999),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "unitPrice", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], CreateProductDto.prototype, "isStockTracked", void 0);
__decorate([
    ValidateIf((product) => (product.stockQuantity ?? 0) > 0),
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }),
    Min(0),
    Max(999999999999),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "averageCost", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 3 }),
    Min(0),
    Max(100000000),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "stockQuantity", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 3 }),
    Min(0),
    Max(100000000),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "minimumStock", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 3 }),
    Min(0),
    Max(100000000),
    __metadata("design:type", Object)
], CreateProductDto.prototype, "maximumStock", void 0);
//# sourceMappingURL=create-product.dto.js.map