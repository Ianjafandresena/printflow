export declare class UpdateProductDto {
    sku?: string;
    name?: string;
    unitCode?: string;
    packageName?: string | null;
    packageQuantity?: number | null;
    packagePrice?: number | null;
    category?: string | null;
    description?: string | null;
    imageDataUrl?: string | null;
    unitPrice?: number;
    averageCost?: number;
    minimumStock?: number;
    maximumStock?: number | null;
    isActive?: boolean;
    isStockTracked?: boolean;
}
