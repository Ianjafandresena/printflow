import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { CashSession } from './cash-session.entity.js';
export type CashMovementType = 'SALE' | 'PRINTING' | 'REFUND' | 'SUPPLIER_PAYMENT' | 'ADJUSTMENT';
export type CashMovementDirection = 'IN' | 'OUT';
export declare class CashMovement {
    id: string;
    companyId: string | null;
    sessionId: string;
    session: Relation<CashSession>;
    type: CashMovementType;
    direction: CashMovementDirection;
    amount: string;
    reference: string | null;
    reason: string | null;
    createdById: string;
    createdByMembershipId: string | null;
    sourceSaleId: string | null;
    sourceSupplierPaymentId: string | null;
    sourcePrintingJobId: string | null;
    createdBy: Relation<User>;
    createdAt: Date;
}
