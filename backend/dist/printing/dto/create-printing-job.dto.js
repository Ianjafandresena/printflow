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
import { IsDateString, IsEnum, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength, } from 'class-validator';
import { PaymentMethod } from '../../sales/sale-status.enum.js';
export class CreatePrintingJobDto {
    idempotencyKey;
    title;
    description;
    customerName;
    rateId;
    pageCount;
    copies;
    paymentMethod;
    dueDate;
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], CreatePrintingJobDto.prototype, "idempotencyKey", void 0);
__decorate([
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString(),
    MinLength(1),
    MaxLength(160),
    __metadata("design:type", String)
], CreatePrintingJobDto.prototype, "title", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(4000),
    __metadata("design:type", Object)
], CreatePrintingJobDto.prototype, "description", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(160),
    __metadata("design:type", Object)
], CreatePrintingJobDto.prototype, "customerName", void 0);
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], CreatePrintingJobDto.prototype, "rateId", void 0);
__decorate([
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(100000),
    __metadata("design:type", Number)
], CreatePrintingJobDto.prototype, "pageCount", void 0);
__decorate([
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(100000),
    __metadata("design:type", Number)
], CreatePrintingJobDto.prototype, "copies", void 0);
__decorate([
    IsEnum(PaymentMethod),
    __metadata("design:type", String)
], CreatePrintingJobDto.prototype, "paymentMethod", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", Object)
], CreatePrintingJobDto.prototype, "dueDate", void 0);
//# sourceMappingURL=create-printing-job.dto.js.map