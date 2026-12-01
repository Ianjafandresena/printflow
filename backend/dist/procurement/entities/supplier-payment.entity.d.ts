import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { SupplierInvoice } from './supplier-invoice.entity.js';
export declare class SupplierPayment {
    id: string;
    companyId: string | null;
    supplierInvoiceId: string;
    invoice: Relation<SupplierInvoice>;
    amount: string;
    paymentMethod: string;
    paidAt: Date;
    reference: string | null;
    observations: string | null;
    createdById: string;
    createdByMembershipId: string | null;
    createdBy: Relation<User>;
    createdAt: Date;
}
