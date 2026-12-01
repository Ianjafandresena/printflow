import type { AuthenticatedRequest } from '../auth/auth.types.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CreatePrintingJobDto } from './dto/create-printing-job.dto.js';
import { CollectPrintingPaymentDto } from './dto/collect-printing-payment.dto.js';
import { UpdatePrintingJobDto } from './dto/update-printing-job.dto.js';
import { RefundPrintingJobDto } from './dto/refund-printing-job.dto.js';
import { PrintingJob } from './entities/printing-job.entity.js';
import { PrintingService } from './printing.service.js';
interface CompanyAwareRequest extends AuthenticatedRequest {
    company?: CompanyRequestContext;
}
export declare class PrintingController {
    private readonly printing;
    constructor(printing: PrintingService);
    findAll(request: CompanyAwareRequest): Promise<PrintingJob[]>;
    create(input: CreatePrintingJobDto, request: CompanyAwareRequest): Promise<PrintingJob>;
    collectPayment(id: string, input: CollectPrintingPaymentDto, request: CompanyAwareRequest): Promise<PrintingJob>;
    refund(id: string, input: RefundPrintingJobDto, request: CompanyAwareRequest): Promise<PrintingJob>;
    updateStatus(id: string, input: UpdatePrintingJobDto, request: CompanyAwareRequest): Promise<PrintingJob>;
}
export {};
