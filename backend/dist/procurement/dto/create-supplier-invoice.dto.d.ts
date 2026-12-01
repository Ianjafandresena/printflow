import { SupplierInvoiceStatus } from '../supplier-invoice-status.enum.js';
export declare class CreateSupplierInvoiceDto {
    invoiceNumber: string;
    total: number;
    invoiceDate?: string | null;
    dueDate?: string | null;
    observations?: string | null;
}
export declare class UpdateSupplierInvoiceDto {
    status: SupplierInvoiceStatus.VALIDATED | SupplierInvoiceStatus.DISPUTED;
}
