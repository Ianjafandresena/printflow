export declare class StockOperationLineDto {
    productId: string;
    quantity: number;
    unitCost?: number;
}
export declare class CreateStockEntryDto {
    locationId: string;
    type: 'MANUAL_ENTRY' | 'CUSTOMER_RETURN';
    reason: string;
    reference?: string;
    comment?: string;
    idempotencyKey: string;
    items: StockOperationLineDto[];
}
export declare class CreateStockExitDto {
    locationId: string;
    type: 'INTERNAL_CONSUMPTION' | 'PRODUCTION_CONSUMPTION' | 'LOSS' | 'EXPIRY' | 'SUPPLIER_RETURN' | 'OTHER';
    reason: string;
    destination?: string;
    reference?: string;
    comment?: string;
    sourceId?: string;
    supplierId?: string;
    purchaseReceiptId?: string;
    idempotencyKey: string;
    items: StockOperationLineDto[];
}
export declare class ReverseStockExitDto {
    reason: string;
    comment?: string;
}
export declare class CreateStockTransferDto {
    sourceLocationId: string;
    destinationLocationId: string;
    comment?: string;
    idempotencyKey: string;
    items: StockOperationLineDto[];
}
export declare class CreateStockLocationDto {
    name: string;
}
export declare class CreateStockCountDto {
    locationId: string;
    comment?: string;
}
export declare class UpdateStockCountDto {
    items: StockCountLineDto[];
}
export declare class StockCountLineDto {
    productId: string;
    countedQuantity: number;
}
