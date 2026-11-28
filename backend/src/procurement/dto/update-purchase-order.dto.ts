import { IsEnum } from 'class-validator';
import { PurchaseOrderStatus } from '../purchase-order-status.enum.js';

export class UpdatePurchaseOrderDto {
  @IsEnum(PurchaseOrderStatus)
  status!: PurchaseOrderStatus;
}
