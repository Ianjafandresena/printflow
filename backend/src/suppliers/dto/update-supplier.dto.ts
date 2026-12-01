import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class UpdateSupplierDto {
  @IsOptional()
  @IsString()
  @MaxLength(160)
  name?: string;

  @IsOptional()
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

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
