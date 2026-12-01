import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { PaymentMethod } from '../../sales/sale-status.enum.js';

export class CreatePrintingJobDto {
  @IsUUID()
  idempotencyKey!: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  description?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  customerName?: string | null;

  @IsUUID()
  rateId!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  pageCount!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  copies!: number;

  @IsEnum(PaymentMethod)
  paymentMethod!: PaymentMethod;

  @IsOptional()
  @IsDateString()
  dueDate?: string | null;
}
