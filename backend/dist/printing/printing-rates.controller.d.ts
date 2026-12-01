import type { AuthenticatedRequest } from '../auth/auth.types.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CreatePrintingRateDto } from './dto/create-printing-rate.dto.js';
import { UpdatePrintingRateDto } from './dto/update-printing-rate.dto.js';
import { PrintingRate } from './entities/printing-rate.entity.js';
import { PrintingRatesService } from './printing-rates.service.js';
interface CompanyAwareRequest extends AuthenticatedRequest {
    company?: CompanyRequestContext;
}
export declare class PrintingRatesController {
    private readonly rates;
    constructor(rates: PrintingRatesService);
    findAll(includeInactive: string | undefined, request: CompanyAwareRequest): Promise<PrintingRate[]>;
    create(input: CreatePrintingRateDto, request: CompanyAwareRequest): Promise<PrintingRate>;
    update(id: string, input: UpdatePrintingRateDto, request: CompanyAwareRequest): Promise<PrintingRate>;
}
export {};
