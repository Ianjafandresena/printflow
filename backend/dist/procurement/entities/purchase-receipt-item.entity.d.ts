import type { Relation } from 'typeorm';
import { Product } from '../../products/entities/product.entity.js';
import { PurchaseOrderItem } from './purchase-order-item.entity.js';
import { PurchaseReceipt } from './purchase-receipt.entity.js';
export declare class PurchaseReceiptItem {
    id: string;
    companyId: string | null;
    purchaseReceiptId: string;
    receipt: Relation<PurchaseReceipt>;
    purchaseOrderId: string;
    purchaseOrderItemId: string;
    purchaseOrderItem: Relation<PurchaseOrderItem>;
    productId: string;
    product: Relation<Product>;
    productName: string;
    acceptedQuantity: number;
    rejectedQuantity: number;
    observations: string | null;
}
