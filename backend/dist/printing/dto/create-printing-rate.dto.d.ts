import { PrintingColorMode } from '../printing-rate.enum.js';
export declare class CreatePrintingRateDto {
    serviceType: string;
    paperFormat: string;
    colorMode: PrintingColorMode;
    pricePerPage: number;
}
