import { SupplierAvailabilityStatus } from '../supplier-availability-status.enum.js';
export declare class CatalogItemDto {
    productId: string;
    unitPrice?: number | null;
    packageName?: string | null;
    packageQuantity?: number | null;
    packagePrice?: number | null;
    availableQuantity?: number | null;
    minimumOrderQuantity?: number | null;
    availabilityStatus?: SupplierAvailabilityStatus;
}
