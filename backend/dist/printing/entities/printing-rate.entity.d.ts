export declare class PrintingRate {
    id: string;
    companyId: string | null;
    serviceType: string;
    paperFormat: string;
    colorMode: 'COLOR' | 'BW';
    pricePerPage: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
