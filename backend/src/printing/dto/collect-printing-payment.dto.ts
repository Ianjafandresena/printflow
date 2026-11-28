import { IsEnum } from 'class-validator';
import { PaymentMethod } from '../../sales/sale-status.enum.js';

export class CollectPrintingPaymentDto {
  @IsEnum(PaymentMethod)
  paymentMethod!: Exclude<PaymentMethod, PaymentMethod.CREDIT>;
}
