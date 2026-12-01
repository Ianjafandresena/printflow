import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { PaymentMethod, SaleStatus } from '../sale-status.enum.js';
import { SaleItem } from './sale-item.entity.js';
import { SaleRefund } from './sale-refund.entity.js';
export declare class Sale {
    id: string;
    companyId: string | null;
    reference: string;
    employeeId: string;
    employeeMembershipId: string | null;
    idempotencyKey: string | null;
    employee: User;
    customerName: string | null;
    paymentMethod: PaymentMethod;
    status: SaleStatus;
    total: string;
    createdAt: Date;
    items: Relation<SaleItem[]>;
    refunds: Relation<SaleRefund[]>;
}
