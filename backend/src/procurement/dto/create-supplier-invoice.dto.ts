import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { SupplierInvoiceStatus } from '../supplier-invoice-status.enum.js';

export class CreateSupplierInvoiceDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  invoiceNumber!: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(99999999999999)
  total!: number;

  @IsOptional()
  @IsDateString()
  invoiceDate?: string | null;

  @IsOptional()
  @IsDateString()
  dueDate?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  observations?: string | null;
}

export class UpdateSupplierInvoiceDto {
  @IsIn([SupplierInvoiceStatus.VALIDATED, SupplierInvoiceStatus.DISPUTED])
  status!: SupplierInvoiceStatus.VALIDATED | SupplierInvoiceStatus.DISPUTED;
}
