import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { Supplier } from '../../suppliers/entities/supplier.entity.js';
import { PurchaseOrderStatus } from '../purchase-order-status.enum.js';
import { PurchaseOrderItem } from './purchase-order-item.entity.js';
import { PurchaseReceipt } from './purchase-receipt.entity.js';
import { SupplierInvoice } from './supplier-invoice.entity.js';
export declare class PurchaseOrder {
    id: string;
    companyId: string | null;
    reference: string;
    supplierId: string;
    supplier: Supplier;
    createdById: string;
    createdByMembershipId: string | null;
    createdBy: User;
    status: PurchaseOrderStatus;
    total: string;
    expectedDeliveryDate: string | null;
    createdAt: Date;
    updatedAt: Date;
    items: Relation<PurchaseOrderItem[]>;
    receipts: Relation<PurchaseReceipt[]>;
    invoices: Relation<SupplierInvoice[]>;
}
