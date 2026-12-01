export declare class Product {
    id: string;
    companyId: string | null;
    sku: string;
    name: string;
    category: string | null;
    unitCode: string;
    packageName: string | null;
    packageQuantity: number | null;
    packagePrice: string | null;
    description: string | null;
    imageDataUrl: string | null;
    unitPrice: string;
    isStockTracked: boolean;
    averageCost: string | null;
    stockQuantity: number;
    minimumStock: number;
    maximumStock: number | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
