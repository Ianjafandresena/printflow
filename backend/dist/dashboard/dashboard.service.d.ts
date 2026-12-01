import { Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { PrintingJob } from '../printing/entities/printing-job.entity.js';
import { Sale } from '../sales/entities/sale.entity.js';
import { User } from '../users/entities/user.entity.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CompanyMembership } from '../companies/entities/company-membership.entity.js';
export interface RevenueDay {
    date: string;
    amount: string | null;
    salesCount: number;
}
export interface EmployeePerformance {
    id: string;
    name: string;
    salesCount: number;
    salesRevenue: string | null;
    printingJobs: number;
}
export declare class DashboardService {
    private readonly sales;
    private readonly printingJobs;
    private readonly users;
    private readonly memberships;
    constructor(sales: Repository<Sale>, printingJobs: Repository<PrintingJob>, users: Repository<User>, memberships: Repository<CompanyMembership>);
    getSummary(actor: AuthenticatedUser, fromInput?: string, toInput?: string, employeeId?: string, operationType?: string, company?: CompanyRequestContext): Promise<{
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
        revenueByDay: RevenueDay[];
        topEmployees: EmployeePerformance[];
        recentOperations: Array<Record<string, string | number | null>>;
    }>;
    getStatistics(actor: AuthenticatedUser, fromInput?: string, toInput?: string, employeeId?: string, operationType?: string, company?: CompanyRequestContext): Promise<{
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
        employees: EmployeePerformance[];
        revenueByDay: RevenueDay[];
    }>;
    private getCompanySummary;
    private getCompanyStatistics;
    private getCompanySalesAnalytics;
    private getCompanyPrintingAnalytics;
    private combineCompanyEmployeePerformance;
    private combineCompanyRevenueByDay;
    private companyEmployeeFilter;
    private companyDateRange;
    private getRevenueByDay;
    private getEmployeePerformance;
    private getRecentSales;
    private getRecentPrintingJobs;
}
