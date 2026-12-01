import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
export declare class ActivityLog {
    id: string;
    actorId: string;
    actor: Relation<User>;
    method: string;
    route: string;
    statusCode: number;
    entityId: string | null;
    details: Record<string, string | null>;
    createdAt: Date;
}
