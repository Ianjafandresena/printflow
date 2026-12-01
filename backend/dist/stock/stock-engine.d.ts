import { type EntityManager } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { StockLocation } from './entities/stock-location.entity.js';
import { StockOperation, type StockOperationType } from './entities/stock-operation.entity.js';
export interface StockEngineLine {
    productId: string;
    quantityChange: number;
    unitCost?: string | null;
}
export interface StockEngineInput {
    type: StockOperationType;
    lines: StockEngineLine[];
    locationId?: string;
    sourceLocationId?: string;
    destinationLocationId?: string;
    destination?: string | null;
    sourceType?: string | null;
    sourceId?: string | null;
    sourceReference?: string | null;
    reason?: string | null;
    comment?: string | null;
    idempotencyKey?: string | null;
    sourceOperationId?: string | null;
    existingOperationId?: string;
}
export declare function applyStockOperation(manager: EntityManager, actor: AuthenticatedUser, company: CompanyRequestContext | undefined, input: StockEngineInput): Promise<StockOperation>;
export declare function defaultStockLocationId(manager: EntityManager, company?: CompanyRequestContext): Promise<string>;
export declare function ensureDefaultStockLocation(manager: EntityManager, company?: CompanyRequestContext): Promise<StockLocation>;
