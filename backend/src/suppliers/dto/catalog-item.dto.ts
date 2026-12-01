import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { SupplierAvailabilityStatus } from '../supplier-availability-status.enum.js';

export class CatalogItemDto {
  @IsUUID()
  productId!: string;

  @Transform(({ value }) => value == null || value === '' ? null : Number(value))
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  unitPrice?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  packageName?: string | null;

  @IsOptional()
  @Transform(({ value }) => value == null || value === '' ? null : Number(value))
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0.001)
  @Max(100000000)
  packageQuantity?: number | null;

  @IsOptional()
  @Transform(({ value }) => value == null || value === '' ? null : Number(value))
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(999999999999)
  packagePrice?: number | null;

  @IsOptional()
  @Transform(({ value }) => value == null || value === '' ? null : Number(value))
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0)
  @Max(100000000)
  availableQuantity?: number | null;

  @IsOptional()
  @Transform(({ value }) => value == null || value === '' ? null : Number(value))
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0.001)
  @Max(100000000)
  minimumOrderQuantity?: number | null;

  @IsOptional()
  @IsEnum(SupplierAvailabilityStatus)
  availabilityStatus?: SupplierAvailabilityStatus;
}
