import { PaymentMethod } from '../../sales/sale-status.enum.js';
export declare class CreatePrintingJobDto {
    idempotencyKey: string;
    title: string;
    description?: string | null;
    customerName?: string | null;
    rateId: string;
    pageCount: number;
    copies: number;
    paymentMethod: PaymentMethod;
    dueDate?: string | null;
}
