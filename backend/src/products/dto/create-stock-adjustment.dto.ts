import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  NotEquals,
} from 'class-validator';

export class CreateStockAdjustmentDto {
  @Type(() => Number)
  @IsInt()
  @Min(-1000000)
  @Max(1000000)
  @NotEquals(0)
  quantityChange!: number;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(3)
  @MaxLength(1000)
  reason!: string;
}
