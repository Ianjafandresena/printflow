import { DataSource, EntityManager, Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { PrintingJob } from '../printing/entities/printing-job.entity.js';
import { PrintingRefund } from '../printing/entities/printing-refund.entity.js';
import { SaleRefund } from '../sales/entities/sale-refund.entity.js';
import { Sale } from '../sales/entities/sale.entity.js';
import { CashMovement } from './entities/cash-movement.entity.js';
import { CashSession } from './entities/cash-session.entity.js';
import { CloseCashSessionDto } from './dto/close-cash-session.dto.js';
import { CreateCashMovementDto } from './dto/create-cash-movement.dto.js';
import { OpenCashSessionDto } from './dto/open-cash-session.dto.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
export declare class CashService {
    private readonly sessions;
    private readonly movements;
    private readonly sales;
    private readonly printingJobs;
    private readonly refunds;
    private readonly printingRefunds;
    private readonly dataSource;
    constructor(sessions: Repository<CashSession>, movements: Repository<CashMovement>, sales: Repository<Sale>, printingJobs: Repository<PrintingJob>, refunds: Repository<SaleRefund>, printingRefunds: Repository<PrintingRefund>, dataSource: DataSource);
    current(company?: CompanyRequestContext): Promise<{
        session: CashSession | null;
        theoreticalBalance: string | null;
        movements: CashMovement[];
    }>;
    open(input: OpenCashSessionDto, actor: AuthenticatedUser, company?: CompanyRequestContext): Promise<CashSession>;
    close(input: CloseCashSessionDto, actor: AuthenticatedUser, company?: CompanyRequestContext): Promise<CashSession>;
    createManualMovement(input: CreateCashMovementDto, actor: AuthenticatedUser, company?: CompanyRequestContext): Promise<CashMovement>;
    findMovementHistory(companyId?: string): Promise<CashMovement[]>;
    findRecentSessions(companyId?: string): Promise<CashSession[]>;
    report(fromInput?: string, toInput?: string): Promise<{
        from: string;
        to: string;
        totalCollected: string;
        byMethod: Array<{
            method: string;
            sales: string;
            printing: string;
            refunds: string;
            net: string;
        }>;
    }>;
    recordCashPayment(manager: EntityManager, input: {
        type: 'SALE' | 'PRINTING';
        amount: string;
        reference: string;
        actorId: string;
        saleId?: string;
        printingJobId?: string;
    }, company?: CompanyRequestContext): Promise<void>;
    recordCashRefund(manager: EntityManager, amount: string, reference: string, actorId: string, reason?: string, company?: CompanyRequestContext, saleId?: string, printingJobId?: string): Promise<void>;
    private findOpenSession;
    private calculateBalance;
    private parsePeriod;
}
