import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { PaymentMethod } from '../sale-status.enum.js';
import { Sale } from './sale.entity.js';
export declare class SaleRefund {
    id: string;
    companyId: string | null;
    saleId: string;
    sale: Relation<Sale>;
    amount: string;
    paymentMethod: PaymentMethod;
    reason: string;
    refundedById: string;
    refundedByMembershipId: string | null;
    refundedBy: Relation<User>;
    refundedAt: Date;
}
