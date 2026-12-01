import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { Product } from './product.entity.js';
import { StockLocation } from '../../stock/entities/stock-location.entity.js';
import { StockOperation } from '../../stock/entities/stock-operation.entity.js';
export type StockMovementType = 'SALE' | 'REFUND' | 'RECEIPT' | 'ADJUSTMENT' | 'MANUAL_ENTRY' | 'INTERNAL_CONSUMPTION' | 'PRODUCTION_CONSUMPTION' | 'LOSS' | 'EXPIRY' | 'SUPPLIER_RETURN' | 'CUSTOMER_RETURN' | 'TRANSFER_IN' | 'TRANSFER_OUT' | 'INVENTORY_ADJUSTMENT' | 'OPENING_BALANCE' | 'REVERSAL' | 'OTHER';
export declare class StockMovement {
    id: string;
    companyId: string | null;
    operationId: string | null;
    operation: Relation<StockOperation> | null;
    locationId: string | null;
    location: Relation<StockLocation> | null;
    productId: string;
    product: Relation<Product>;
    type: StockMovementType;
    quantityChange: number;
    stockBefore: number;
    stockAfter: number;
    unitCost: string | null;
    reference: string | null;
    reason: string | null;
    createdById: string;
    createdByMembershipId: string | null;
    createdBy: Relation<User>;
    createdAt: Date;
}
