import { DataSource, Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { CashService } from '../cash/cash.service.js';
import { CollectSalePaymentDto } from './dto/collect-sale-payment.dto.js';
import { CreateSaleDto } from './dto/create-sale.dto.js';
import { RefundSaleDto } from './dto/refund-sale.dto.js';
import { Sale } from './entities/sale.entity.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
export declare class SalesService {
    private readonly sales;
    private readonly dataSource;
    private readonly cash;
    constructor(sales: Repository<Sale>, dataSource: DataSource, cash: CashService);
    findAll(actor: AuthenticatedUser, company?: CompanyRequestContext): Promise<Sale[]>;
    create(input: CreateSaleDto, actor: AuthenticatedUser, company?: CompanyRequestContext): Promise<Sale>;
    findOne(id: string, actor: AuthenticatedUser, company?: CompanyRequestContext): Promise<Sale>;
    collectPayment(id: string, input: CollectSalePaymentDto, actor: AuthenticatedUser, company?: CompanyRequestContext): Promise<Sale>;
    refund(id: string, input: RefundSaleDto, actor: AuthenticatedUser, company?: CompanyRequestContext): Promise<Sale>;
    private hideUnitCosts;
}
