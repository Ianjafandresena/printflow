import type { Relation } from 'typeorm';
import { Product } from '../../products/entities/product.entity.js';
import { SupplierCatalogItem } from '../../suppliers/entities/supplier-catalog-item.entity.js';
import { PurchaseOrder } from './purchase-order.entity.js';
export declare class PurchaseOrderItem {
    id: string;
    companyId: string | null;
    purchaseOrderId: string;
    order: Relation<PurchaseOrder>;
    catalogItemId: string;
    catalogItem: SupplierCatalogItem;
    productId: string;
    product: Product;
    productName: string;
    quantity: number;
    baseQuantity: number;
    unitLabel: string;
    unitType: 'BASE' | 'PACK';
    unitPrice: string;
    subtotal: string;
}
