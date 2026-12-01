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
import { IsDateString, IsIn, IsNumber, IsOptional, IsString, Max, MaxLength, Min, } from 'class-validator';
export class CreateSupplierPaymentDto {
    amount;
    paymentMethod;
    paidAt;
    reference;
    observations;
}
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }),
    Min(0.01),
    Max(99999999999999),
    __metadata("design:type", Number)
], CreateSupplierPaymentDto.prototype, "amount", void 0);
__decorate([
    IsIn(['CASH', 'MOBILE_MONEY', 'BANK_TRANSFER', 'CHECK', 'OTHER']),
    __metadata("design:type", String)
], CreateSupplierPaymentDto.prototype, "paymentMethod", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], CreateSupplierPaymentDto.prototype, "paidAt", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(120),
    __metadata("design:type", Object)
], CreateSupplierPaymentDto.prototype, "reference", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(4000),
    __metadata("design:type", Object)
], CreateSupplierPaymentDto.prototype, "observations", void 0);
//# sourceMappingURL=create-supplier-payment.dto.js.map