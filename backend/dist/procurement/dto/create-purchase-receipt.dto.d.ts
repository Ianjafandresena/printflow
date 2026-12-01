import { PurchaseReceiptStatus } from '../purchase-receipt-status.enum.js';
export declare class PurchaseReceiptLineDto {
    purchaseOrderItemId: string;
    acceptedQuantity: number;
    rejectedQuantity: number;
    observations?: string | null;
}
export declare class CreatePurchaseReceiptDto {
    receivedAt?: string;
    deliveryNote?: string | null;
    observations?: string | null;
    excessAuthorized?: boolean;
    items: PurchaseReceiptLineDto[];
}
export declare class UpdatePurchaseReceiptDto {
    status: PurchaseReceiptStatus.VALIDATED | PurchaseReceiptStatus.CANCELLED;
}
