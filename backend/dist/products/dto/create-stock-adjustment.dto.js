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
import { IsNumber, IsString, Max, MaxLength, Min, MinLength, NotEquals, } from 'class-validator';
export class CreateStockAdjustmentDto {
    quantityChange;
    reason;
}
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 3 }),
    Min(-100000000),
    Max(100000000),
    NotEquals(0),
    __metadata("design:type", Number)
], CreateStockAdjustmentDto.prototype, "quantityChange", void 0);
__decorate([
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString(),
    MinLength(3),
    MaxLength(1000),
    __metadata("design:type", String)
], CreateStockAdjustmentDto.prototype, "reason", void 0);
//# sourceMappingURL=create-stock-adjustment.dto.js.map