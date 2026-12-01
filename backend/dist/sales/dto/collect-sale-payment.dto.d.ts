import { PaymentMethod } from '../sale-status.enum.js';
export declare class CollectSalePaymentDto {
    paymentMethod: Exclude<PaymentMethod, PaymentMethod.CREDIT>;
}
