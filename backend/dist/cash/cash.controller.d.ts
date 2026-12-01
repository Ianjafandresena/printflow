import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { CashService } from './cash.service.js';
import { CloseCashSessionDto } from './dto/close-cash-session.dto.js';
import { CreateCashMovementDto } from './dto/create-cash-movement.dto.js';
import { OpenCashSessionDto } from './dto/open-cash-session.dto.js';
interface CompanyAwareRequest extends AuthenticatedRequest {
    company?: CompanyRequestContext;
}
export declare class CashController {
    private readonly cash;
    constructor(cash: CashService);
    current(request: CompanyAwareRequest): Promise<{
        session: import("./entities/cash-session.entity.js").CashSession | null;
        theoreticalBalance: string | null;
        movements: import("./entities/cash-movement.entity.js").CashMovement[];
    }>;
    open(input: OpenCashSessionDto, request: CompanyAwareRequest): Promise<import("./entities/cash-session.entity.js").CashSession>;
    close(input: CloseCashSessionDto, request: CompanyAwareRequest): Promise<import("./entities/cash-session.entity.js").CashSession>;
    movements(request: CompanyAwareRequest): Promise<import("./entities/cash-movement.entity.js").CashMovement[]>;
    sessions(request: CompanyAwareRequest): Promise<import("./entities/cash-session.entity.js").CashSession[]>;
    createMovement(input: CreateCashMovementDto, request: CompanyAwareRequest): Promise<import("./entities/cash-movement.entity.js").CashMovement>;
    report(from?: string, to?: string, request?: CompanyAwareRequest): Promise<{
        from: string;
        to: string;
        totalCollected: string;
        byMethod: Array<{
            method: string;
            sales: string;
            printing: string;
            refunds: string;
            net: string;
        }>;
    }>;
}
export {};
