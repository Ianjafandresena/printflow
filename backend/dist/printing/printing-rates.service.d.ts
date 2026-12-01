import { Repository } from 'typeorm';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CreatePrintingRateDto } from './dto/create-printing-rate.dto.js';
import { UpdatePrintingRateDto } from './dto/update-printing-rate.dto.js';
import { PrintingRate } from './entities/printing-rate.entity.js';
export declare class PrintingRatesService {
    private readonly rates;
    constructor(rates: Repository<PrintingRate>);
    findAll(includeInactive?: boolean, company?: CompanyRequestContext): Promise<PrintingRate[]>;
    create(input: CreatePrintingRateDto, company?: CompanyRequestContext): Promise<PrintingRate>;
    update(id: string, input: UpdatePrintingRateDto, company?: CompanyRequestContext): Promise<PrintingRate>;
    private saveUnique;
}
