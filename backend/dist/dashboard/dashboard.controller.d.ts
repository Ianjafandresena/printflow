import type { AuthenticatedRequest } from '../auth/auth.types.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { DashboardService } from './dashboard.service.js';
interface CompanyAwareRequest extends AuthenticatedRequest {
    company?: CompanyRequestContext;
}
export declare class DashboardController {
    private readonly dashboard;
    constructor(dashboard: DashboardService);
    getSummary(request: CompanyAwareRequest, from?: string, to?: string, employeeId?: string, operationType?: string): Promise<{
        periodStart: string;
        sales: {
            count: number;
            revenue: string | null;
        };
        printing: {
            count: number;
            revenue: string | null;
            openCount: number;
        };
        activeEmployees: number;
        revenueByDay: import("./dashboard.service.js").RevenueDay[];
        topEmployees: import("./dashboard.service.js").EmployeePerformance[];
        recentOperations: Array<Record<string, string | number | null>>;
    }>;
    getStatistics(request: CompanyAwareRequest, from?: string, to?: string, employeeId?: string, operationType?: string): Promise<{
        from: string;
        to: string;
        sales: {
            count: number;
            revenue: string | null;
        };
        printing: {
            count: number;
            revenue: string | null;
            openCount: number;
        };
        employees: import("./dashboard.service.js").EmployeePerformance[];
        revenueByDay: import("./dashboard.service.js").RevenueDay[];
    }>;
}
export {};
