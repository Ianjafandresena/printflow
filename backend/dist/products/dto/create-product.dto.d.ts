export declare class CreateProductDto {
    sku: string;
    name: string;
    unitCode: string;
    packageName?: string | null;
    packageQuantity?: number | null;
    packagePrice?: number | null;
    category?: string | null;
    description?: string | null;
    imageDataUrl?: string | null;
    unitPrice: number;
    isStockTracked?: boolean;
    averageCost?: number;
    stockQuantity?: number;
    minimumStock?: number;
    maximumStock?: number | null;
}
