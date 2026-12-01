import type { AuthenticatedRequest } from '../auth/auth.types.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto.js';
import { CreatePurchaseOrderBatchDto } from './dto/create-purchase-order-batch.dto.js';
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto.js';
import { UpdatePurchaseOrderDetailsDto } from './dto/update-purchase-order-details.dto.js';
import { CreatePurchaseReceiptDto, UpdatePurchaseReceiptDto } from './dto/create-purchase-receipt.dto.js';
import { CreateSupplierInvoiceDto, UpdateSupplierInvoiceDto } from './dto/create-supplier-invoice.dto.js';
import { CreateSupplierPaymentDto } from './dto/create-supplier-payment.dto.js';
import { PurchaseOrder } from './entities/purchase-order.entity.js';
import { PurchaseReceipt } from './entities/purchase-receipt.entity.js';
import { SupplierInvoice } from './entities/supplier-invoice.entity.js';
import { SupplierPayment } from './entities/supplier-payment.entity.js';
import { ProcurementService } from './procurement.service.js';
interface CompanyRequest extends AuthenticatedRequest {
    company?: CompanyRequestContext;
}
export declare class ProcurementController {
    private readonly procurement;
    constructor(procurement: ProcurementService);
    findAll(request: CompanyRequest): Promise<PurchaseOrder[]>;
    create(input: CreatePurchaseOrderDto, request: CompanyRequest): Promise<PurchaseOrder>;
    createBatch(input: CreatePurchaseOrderBatchDto, request: CompanyRequest): Promise<PurchaseOrder[]>;
    updateDraft(id: string, input: UpdatePurchaseOrderDetailsDto, request: CompanyRequest): Promise<PurchaseOrder>;
    deleteDraft(id: string, request: CompanyRequest): Promise<void>;
    updateStatus(id: string, input: UpdatePurchaseOrderDto, request: CompanyRequest): Promise<PurchaseOrder>;
    createReceipt(id: string, input: CreatePurchaseReceiptDto, request: CompanyRequest): Promise<PurchaseReceipt>;
    updateReceiptStatus(id: string, receiptId: string, input: UpdatePurchaseReceiptDto, request: CompanyRequest): Promise<PurchaseReceipt>;
    createInvoice(id: string, input: CreateSupplierInvoiceDto, request: CompanyRequest): Promise<SupplierInvoice>;
    updateInvoiceStatus(invoiceId: string, input: UpdateSupplierInvoiceDto, request: CompanyRequest): Promise<SupplierInvoice>;
    createPayment(invoiceId: string, input: CreateSupplierPaymentDto, request: CompanyRequest): Promise<SupplierPayment>;
}
export {};
