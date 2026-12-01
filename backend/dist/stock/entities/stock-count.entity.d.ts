import type { Relation } from 'typeorm';
import { StockCountItem } from './stock-count-item.entity.js';
import { StockLocation } from './stock-location.entity.js';
export type StockCountStatus = 'DRAFT' | 'VALIDATED' | 'CANCELLED';
export declare class StockCount {
    id: string;
    companyId: string | null;
    reference: string;
    locationId: string;
    location: Relation<StockLocation>;
    status: StockCountStatus;
    comment: string | null;
    createdById: string;
    createdByMembershipId: string | null;
    validatedById: string | null;
    validatedByMembershipId: string | null;
    validatedAt: Date | null;
    createdAt: Date;
    items: Relation<StockCountItem[]>;
}
