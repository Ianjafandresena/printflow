import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateSupplierDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  name!: string;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  @MaxLength(254)
  email?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  phone?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  address?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  fiscalNumber?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  paymentTerms?: string | null;

  @IsOptional()
  @Transform(({ value }) => value == null ? value : Number(value))
  @IsNumber({ maxDecimalPlaces: 0 })
  @Min(0)
  @Max(3650)
  usualLeadTimeDays?: number | null;
}
