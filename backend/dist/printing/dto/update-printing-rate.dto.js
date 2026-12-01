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
import { IsBoolean, IsEnum, IsNumber, IsOptional, IsString, Max, MaxLength, Min, MinLength, } from 'class-validator';
import { PrintingColorMode } from '../printing-rate.enum.js';
export class UpdatePrintingRateDto {
    serviceType;
    paperFormat;
    colorMode;
    pricePerPage;
    isActive;
}
__decorate([
    IsOptional(),
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString(),
    MinLength(2),
    MaxLength(100),
    __metadata("design:type", String)
], UpdatePrintingRateDto.prototype, "serviceType", void 0);
__decorate([
    IsOptional(),
    Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value)),
    IsString(),
    MinLength(1),
    MaxLength(40),
    __metadata("design:type", String)
], UpdatePrintingRateDto.prototype, "paperFormat", void 0);
__decorate([
    IsOptional(),
    IsEnum(PrintingColorMode),
    __metadata("design:type", String)
], UpdatePrintingRateDto.prototype, "colorMode", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }),
    Min(0.01),
    Max(999999999999),
    __metadata("design:type", Number)
], UpdatePrintingRateDto.prototype, "pricePerPage", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdatePrintingRateDto.prototype, "isActive", void 0);
//# sourceMappingURL=update-printing-rate.dto.js.map