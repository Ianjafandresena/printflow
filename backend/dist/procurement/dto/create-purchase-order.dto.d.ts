export declare class PurchaseOrderLineDto {
    catalogItemId: string;
    quantity: number;
    unitPrice?: number;
    unitType?: 'BASE' | 'PACK';
}
export declare class CreatePurchaseOrderDto {
    supplierId: string;
    expectedDeliveryDate?: string | null;
    items: PurchaseOrderLineDto[];
}
