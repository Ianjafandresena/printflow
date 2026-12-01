import { DataSource, Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CashService } from '../cash/cash.service.js';
import { CollectPrintingPaymentDto } from './dto/collect-printing-payment.dto.js';
import { RefundPrintingJobDto } from './dto/refund-printing-job.dto.js';
import { CreatePrintingJobDto } from './dto/create-printing-job.dto.js';
import { UpdatePrintingJobDto } from './dto/update-printing-job.dto.js';
import { PrintingJob } from './entities/printing-job.entity.js';
export declare class PrintingService {
    private readonly jobs;
    private readonly dataSource;
    private readonly cash;
    constructor(jobs: Repository<PrintingJob>, dataSource: DataSource, cash: CashService);
    findAll(actor: AuthenticatedUser, company?: CompanyRequestContext): Promise<PrintingJob[]>;
    create(input: CreatePrintingJobDto, actor: AuthenticatedUser, company?: CompanyRequestContext): Promise<PrintingJob>;
    collectPayment(id: string, input: CollectPrintingPaymentDto, actor: AuthenticatedUser, company?: CompanyRequestContext): Promise<PrintingJob>;
    refund(id: string, input: RefundPrintingJobDto, actor: AuthenticatedUser, company?: CompanyRequestContext): Promise<PrintingJob>;
    updateStatus(id: string, input: UpdatePrintingJobDto, actor: AuthenticatedUser, company?: CompanyRequestContext): Promise<PrintingJob>;
}
