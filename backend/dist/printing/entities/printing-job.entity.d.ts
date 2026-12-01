import { User } from '../../users/entities/user.entity.js';
import { PrintingRate } from './printing-rate.entity.js';
import { PaymentMethod } from '../../sales/sale-status.enum.js';
import { PrintingJobStatus } from '../printing-status.enum.js';
export declare class PrintingJob {
    id: string;
    companyId: string | null;
    reference: string;
    title: string;
    description: string | null;
    customerName: string | null;
    employeeId: string;
    employeeMembershipId: string | null;
    idempotencyKey: string | null;
    employee: User;
    rateId: string | null;
    rate: PrintingRate | null;
    pageCount: number;
    copies: number;
    paymentMethod: PaymentMethod;
    paymentStatus: 'PAID' | 'PENDING';
    price: string;
    status: PrintingJobStatus;
    dueDate: string | null;
    createdAt: Date;
    updatedAt: Date;
}
