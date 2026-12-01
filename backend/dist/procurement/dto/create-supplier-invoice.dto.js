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
import { IsDateString, IsIn, IsNumber, IsOptional, IsString, Max, MaxLength, Min, MinLength, } from 'class-validator';
import { SupplierInvoiceStatus } from '../supplier-invoice-status.enum.js';
export class CreateSupplierInvoiceDto {
    invoiceNumber;
    total;
    invoiceDate;
    dueDate;
    observations;
}
__decorate([
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString(),
    MinLength(1),
    MaxLength(100),
    __metadata("design:type", String)
], CreateSupplierInvoiceDto.prototype, "invoiceNumber", void 0);
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }),
    Min(0.01),
    Max(99999999999999),
    __metadata("design:type", Number)
], CreateSupplierInvoiceDto.prototype, "total", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", Object)
], CreateSupplierInvoiceDto.prototype, "invoiceDate", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", Object)
], CreateSupplierInvoiceDto.prototype, "dueDate", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(4000),
    __metadata("design:type", Object)
], CreateSupplierInvoiceDto.prototype, "observations", void 0);
export class UpdateSupplierInvoiceDto {
    status;
}
__decorate([
    IsIn([SupplierInvoiceStatus.VALIDATED, SupplierInvoiceStatus.DISPUTED]),
    __metadata("design:type", String)
], UpdateSupplierInvoiceDto.prototype, "status", void 0);
//# sourceMappingURL=create-supplier-invoice.dto.js.map