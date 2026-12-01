import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { PurchaseReceiptStatus } from '../purchase-receipt-status.enum.js';

export class PurchaseReceiptLineDto {
  @IsUUID()
  purchaseOrderItemId!: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0)
  @Max(100000000)
  acceptedQuantity!: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0)
  @Max(100000000)
  rejectedQuantity!: number;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  observations?: string | null;
}

export class CreatePurchaseReceiptDto {
  @IsOptional()
  @IsDateString()
  receivedAt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  deliveryNote?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  observations?: string | null;

  @IsOptional()
  @IsBoolean()
  excessAuthorized?: boolean;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PurchaseReceiptLineDto)
  items!: PurchaseReceiptLineDto[];
}

export class UpdatePurchaseReceiptDto {
  @IsString()
  @IsIn([PurchaseReceiptStatus.VALIDATED, PurchaseReceiptStatus.CANCELLED])
  status!: PurchaseReceiptStatus.VALIDATED | PurchaseReceiptStatus.CANCELLED;
}
