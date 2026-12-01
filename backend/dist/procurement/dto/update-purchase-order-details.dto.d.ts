import { PurchaseOrderLineDto } from './create-purchase-order.dto.js';
export declare class UpdatePurchaseOrderDetailsDto {
    expectedDeliveryDate?: string | null;
    items: PurchaseOrderLineDto[];
}
