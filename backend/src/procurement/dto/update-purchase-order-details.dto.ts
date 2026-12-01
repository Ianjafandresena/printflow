import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { PurchaseOrderLineDto } from './create-purchase-order.dto.js';

export class UpdatePurchaseOrderDetailsDto {
  @IsOptional()
  @IsDateString()
  expectedDeliveryDate?: string | null;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PurchaseOrderLineDto)
  items!: PurchaseOrderLineDto[];
}
