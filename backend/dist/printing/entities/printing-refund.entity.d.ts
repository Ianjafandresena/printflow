import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { PrintingJob } from './printing-job.entity.js';
export declare class PrintingRefund {
    id: string;
    companyId: string | null;
    printingJobId: string;
    printingJob: Relation<PrintingJob>;
    amount: string;
    paymentMethod: string;
    reason: string;
    refundedById: string;
    refundedByMembershipId: string | null;
    refundedBy: Relation<User>;
    refundedAt: Date;
}
