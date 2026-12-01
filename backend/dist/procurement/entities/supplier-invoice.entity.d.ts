import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { SupplierInvoiceStatus } from '../supplier-invoice-status.enum.js';
import { PurchaseOrder } from './purchase-order.entity.js';
import { SupplierPayment } from './supplier-payment.entity.js';
export declare class SupplierInvoice {
    id: string;
    companyId: string | null;
    purchaseOrderId: string;
    purchaseOrder: Relation<PurchaseOrder>;
    supplierId: string;
    invoiceNumber: string;
    total: string;
    status: SupplierInvoiceStatus;
    invoiceDate: string | null;
    dueDate: string | null;
    observations: string | null;
    createdById: string;
    createdByMembershipId: string | null;
    createdBy: Relation<User>;
    createdAt: Date;
    payments: Relation<SupplierPayment[]>;
}
