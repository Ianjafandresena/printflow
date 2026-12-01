import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class StockOperationLineDto {
  @IsUUID()
  productId!: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0.001)
  @Max(100000000)
  quantity!: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(999999999999)
  unitCost?: number;
}

export class CreateStockEntryDto {
  @IsUUID()
  locationId!: string;

  @IsIn(['MANUAL_ENTRY', 'CUSTOMER_RETURN'])
  type!: 'MANUAL_ENTRY' | 'CUSTOMER_RETURN';

  @Transform(trim)
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  reason!: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(80)
  reference?: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(1000)
  comment?: string;

  @IsUUID()
  idempotencyKey!: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => StockOperationLineDto)
  items!: StockOperationLineDto[];
}

export class CreateStockExitDto {
  @IsUUID()
  locationId!: string;

  @IsIn([
    'INTERNAL_CONSUMPTION',
    'PRODUCTION_CONSUMPTION',
    'LOSS',
    'EXPIRY',
    'SUPPLIER_RETURN',
    'OTHER',
  ])
  type!:
    | 'INTERNAL_CONSUMPTION'
    | 'PRODUCTION_CONSUMPTION'
    | 'LOSS'
    | 'EXPIRY'
    | 'SUPPLIER_RETURN'
    | 'OTHER';

  @Transform(trim)
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  reason!: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(160)
  destination?: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(80)
  reference?: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(1000)
  comment?: string;

  @IsOptional()
  @IsUUID()
  sourceId?: string;

  @IsOptional()
  @IsUUID()
  supplierId?: string;

  @IsOptional()
  @IsUUID()
  purchaseReceiptId?: string;

  @IsUUID()
  idempotencyKey!: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => StockOperationLineDto)
  items!: StockOperationLineDto[];
}

export class ReverseStockExitDto {
  @Transform(trim)
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  reason!: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(1000)
  comment?: string;
}

export class CreateStockTransferDto {
  @IsUUID()
  sourceLocationId!: string;

  @IsUUID()
  destinationLocationId!: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(1000)
  comment?: string;

  @IsUUID()
  idempotencyKey!: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => StockOperationLineDto)
  items!: StockOperationLineDto[];
}

export class CreateStockLocationDto {
  @Transform(trim)
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;
}

export class CreateStockCountDto {
  @IsUUID()
  locationId!: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(1000)
  comment?: string;
}

export class UpdateStockCountDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => StockCountLineDto)
  items!: StockCountLineDto[];
}

export class StockCountLineDto {
  @IsUUID()
  productId!: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0)
  @Max(100000000)
  countedQuantity!: number;
}
