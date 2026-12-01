import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { CreateSaleDto } from './dto/create-sale.dto.js';
import { CollectSalePaymentDto } from './dto/collect-sale-payment.dto.js';
import { RefundSaleDto } from './dto/refund-sale.dto.js';
import { Sale } from './entities/sale.entity.js';
import { SalesService } from './sales.service.js';
interface CompanyAwareRequest extends AuthenticatedRequest {
    company?: CompanyRequestContext;
}
export declare class SalesController {
    private readonly sales;
    constructor(sales: SalesService);
    findAll(request: CompanyAwareRequest): Promise<Sale[]>;
    findOne(id: string, request: CompanyAwareRequest): Promise<Sale>;
    create(input: CreateSaleDto, request: CompanyAwareRequest): Promise<Sale>;
    collectPayment(id: string, input: CollectSalePaymentDto, request: CompanyAwareRequest): Promise<Sale>;
    refund(id: string, input: RefundSaleDto, request: CompanyAwareRequest): Promise<Sale>;
}
export {};
