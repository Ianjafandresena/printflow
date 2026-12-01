import { PaymentMethod } from '../../sales/sale-status.enum.js';
export declare class CollectPrintingPaymentDto {
    paymentMethod: Exclude<PaymentMethod, PaymentMethod.CREDIT>;
}
