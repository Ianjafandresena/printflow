import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { PurchaseOrder } from './purchase-order.entity.js';
import { PurchaseReceiptItem } from './purchase-receipt-item.entity.js';
import { PurchaseReceiptStatus } from '../purchase-receipt-status.enum.js';
export declare class PurchaseReceipt {
    id: string;
    companyId: string | null;
    reference: string;
    purchaseOrderId: string;
    purchaseOrder: Relation<PurchaseOrder>;
    receivedById: string;
    receivedByMembershipId: string | null;
    receivedBy: Relation<User>;
    status: PurchaseReceiptStatus;
    receivedAt: Date;
    deliveryNote: string | null;
    observations: string | null;
    excessAuthorized: boolean;
    validatedAt: Date | null;
    createdAt: Date;
    items: Relation<PurchaseReceiptItem[]>;
}
