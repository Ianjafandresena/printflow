import { ArrayMaxSize, ArrayMinSize, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CreatePurchaseOrderDto } from './create-purchase-order.dto.js';

export class CreatePurchaseOrderBatchDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => CreatePurchaseOrderDto)
  groups!: CreatePurchaseOrderDto[];
}
