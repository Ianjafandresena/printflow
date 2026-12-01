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
import { IsBoolean, IsEmail, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
export class UpdateSupplierDto {
    name;
    email;
    phone;
    address;
    fiscalNumber;
    paymentTerms;
    usualLeadTimeDays;
    isActive;
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(160),
    __metadata("design:type", String)
], UpdateSupplierDto.prototype, "name", void 0);
__decorate([
    IsOptional(),
    IsEmail(),
    MaxLength(254),
    __metadata("design:type", Object)
], UpdateSupplierDto.prototype, "email", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(40),
    __metadata("design:type", Object)
], UpdateSupplierDto.prototype, "phone", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(2000),
    __metadata("design:type", Object)
], UpdateSupplierDto.prototype, "address", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(80),
    __metadata("design:type", Object)
], UpdateSupplierDto.prototype, "fiscalNumber", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(160),
    __metadata("design:type", Object)
], UpdateSupplierDto.prototype, "paymentTerms", void 0);
__decorate([
    IsOptional(),
    Transform(({ value }) => value == null ? value : Number(value)),
    IsNumber({ maxDecimalPlaces: 0 }),
    Min(0),
    Max(3650),
    __metadata("design:type", Object)
], UpdateSupplierDto.prototype, "usualLeadTimeDays", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateSupplierDto.prototype, "isActive", void 0);
//# sourceMappingURL=update-supplier.dto.js.map