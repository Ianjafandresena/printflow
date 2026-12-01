import { PaymentMethod } from '../sale-status.enum.js';
export declare class SaleLineDto {
    productId: string;
    quantity: number;
    unitType?: 'BASE' | 'PACK';
}
export declare class CreateSaleDto {
    idempotencyKey: string;
    items: SaleLineDto[];
    paymentMethod: PaymentMethod;
    customerName?: string | null;
}
