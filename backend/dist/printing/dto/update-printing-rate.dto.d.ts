import { PrintingColorMode } from '../printing-rate.enum.js';
export declare class UpdatePrintingRateDto {
    serviceType?: string;
    paperFormat?: string;
    colorMode?: PrintingColorMode;
    pricePerPage?: number;
    isActive?: boolean;
}
