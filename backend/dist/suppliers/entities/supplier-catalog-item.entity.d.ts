import { Product } from '../../products/entities/product.entity.js';
import { Supplier } from './supplier.entity.js';
import { SupplierAvailabilityStatus } from '../supplier-availability-status.enum.js';
export declare class SupplierCatalogItem {
    id: string;
    companyId: string | null;
    supplierId: string;
    supplier: Supplier;
    productId: string;
    product: Product;
    unitPrice: string | null;
    packageName: string | null;
    packageQuantity: number | null;
    packagePrice: string | null;
    availableQuantity: number | null;
    minimumOrderQuantity: number | null;
    availabilityStatus: SupplierAvailabilityStatus;
    updatedAt: Date;
}
