import { IsEnum } from 'class-validator';
import { PaymentMethod } from '../sale-status.enum.js';

export class CollectSalePaymentDto {
  @IsEnum(PaymentMethod)
  paymentMethod!: Exclude<PaymentMethod, PaymentMethod.CREDIT>;
}
