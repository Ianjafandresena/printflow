import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
export declare class CashSession {
    id: string;
    companyId: string | null;
    openedById: string;
    openedByMembershipId: string | null;
    openedBy: Relation<User>;
    openingBalance: string;
    openedAt: Date;
    closedById: string | null;
    closedByMembershipId: string | null;
    closedBy: Relation<User> | null;
    closedAt: Date | null;
    expectedBalance: string | null;
    countedBalance: string | null;
    difference: string | null;
}
