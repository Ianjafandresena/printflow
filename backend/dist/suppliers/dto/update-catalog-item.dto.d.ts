import { SupplierAvailabilityStatus } from '../supplier-availability-status.enum.js';
export declare class UpdateCatalogItemDto {
    unitPrice?: number | null;
    packageName?: string | null;
    packageQuantity?: number | null;
    packagePrice?: number | null;
    availableQuantity?: number | null;
    minimumOrderQuantity?: number | null;
    availabilityStatus?: SupplierAvailabilityStatus;
}
