import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { PrintingJob } from '../printing/entities/printing-job.entity.js';
import { PrintingJobStatus } from '../printing/printing-status.enum.js';
import { Sale } from '../sales/entities/sale.entity.js';
import { SaleStatus } from '../sales/sale-status.enum.js';
import { fromMinorUnits, toMinorUnits } from '../common/utils/money.js';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../users/user-role.enum.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CompanyMembership } from '../companies/entities/company-membership.entity.js';
import { MembershipStatus } from '../companies/company.enums.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { hasPermission } from '../rbac/legacy-permissions.js';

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

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Sale)
    private readonly sales: Repository<Sale>,
    @InjectRepository(PrintingJob)
    private readonly printingJobs: Repository<PrintingJob>,
    @InjectRepository(User)
    private readonly users: Repository<User>,
    @InjectRepository(CompanyMembership)
    private readonly memberships: Repository<CompanyMembership>,
  ) {}

  async getSummary(
    actor: AuthenticatedUser,
    fromInput?: string,
    toInput?: string,
    employeeId?: string,
    operationType?: string,
    company?: CompanyRequestContext,
  ): Promise<{
    periodStart: string;
    sales: { count: number; revenue: string | null };
    printing: { count: number; revenue: string | null; openCount: number };
    activeEmployees: number;
    revenueByDay: RevenueDay[];
    topEmployees: EmployeePerformance[];
    recentOperations: Array<Record<string, string | number | null>>;
  }> {
    if (company) {
      return this.getCompanySummary(
        actor,
        company,
        fromInput,
        toInput,
        employeeId,
        operationType,
      );
    }

    const now = new Date();
    const defaultStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const periodStart = fromInput ? new Date(`${fromInput}T00:00:00.000Z`) : defaultStart;
    const periodEnd = toInput
      ? new Date(new Date(`${toInput}T00:00:00.000Z`).getTime() + 86400000)
      : new Date(now.getTime() + 1);
    if (
      Number.isNaN(periodStart.getTime()) ||
      Number.isNaN(periodEnd.getTime()) ||
      periodStart >= periodEnd
    ) {
      throw new BadRequestException('La période du tableau de bord est invalide.');
    }
    const periodStartIso = periodStart.toISOString();
    const periodEndIso = periodEnd.toISOString();

    const salesSummaryQuery = this.sales
      .createQueryBuilder('sale')
      .select('COUNT(sale.id)', 'count')
      .addSelect('COALESCE(SUM(sale.total), 0)', 'revenue')
      .where('sale.createdAt >= :periodStart AND sale.createdAt < :periodEnd', {
        periodStart: periodStartIso,
        periodEnd: periodEndIso,
      })
      .andWhere('sale.status = :status', { status: SaleStatus.PAID })
      .andWhere('sale.companyId IS NULL');
    const printingSummaryQuery = this.printingJobs
      .createQueryBuilder('job')
      .select(
        'COUNT(job.id) FILTER (WHERE job.status NOT IN (:...excludedStatuses))',
        'count',
      )
      .addSelect(
        'COALESCE(SUM(job.price) FILTER (WHERE job.status IN (:...completedStatuses)), 0)',
        'revenue',
      )
      .addSelect(
        'COUNT(job.id) FILTER (WHERE job.status IN (:...openStatuses))',
        'openCount',
      )
      .where('job.createdAt >= :periodStart AND job.createdAt < :periodEnd', {
        periodStart: periodStartIso,
        periodEnd: periodEndIso,
      })
      .andWhere('job.companyId IS NULL')
      .setParameter('excludedStatuses', [PrintingJobStatus.CANCELLED, PrintingJobStatus.REFUNDED])
      .setParameter('completedStatuses', [PrintingJobStatus.COMPLETED, PrintingJobStatus.DELIVERED])
      .setParameter('openStatuses', [PrintingJobStatus.PENDING, PrintingJobStatus.IN_PROGRESS]);

    if (!hasPermission(actor.role, undefined, PermissionCode.salesReadAll)) {
      salesSummaryQuery.andWhere('sale.employeeId = :employeeId', {
        employeeId: actor.id,
      });
      printingSummaryQuery.andWhere('job.employeeId = :employeeId', {
        employeeId: actor.id,
      });
    } else if (employeeId) {
      salesSummaryQuery.andWhere('sale.employeeId = :selectedEmployeeId', {
        selectedEmployeeId: employeeId,
      });
      printingSummaryQuery.andWhere('job.employeeId = :selectedEmployeeId', {
        selectedEmployeeId: employeeId,
      });
    }
    if (operationType === 'PRINTING') {
      salesSummaryQuery.andWhere('1 = 0');
    } else if (operationType === 'SALE') {
      printingSummaryQuery.andWhere('1 = 0');
    }

    const [salesSummary, printingSummary, activeEmployees, revenueByDay, performance, recentSales, recentJobs] =
      await Promise.all([
        salesSummaryQuery.getRawOne<{ count: string; revenue: string }>(),
        printingSummaryQuery.getRawOne<{
          count: string;
          revenue: string;
          openCount: string;
        }>(),
        !hasPermission(actor.role, undefined, PermissionCode.salesReadAll)
          ? Promise.resolve(1)
          : this.users
              .createQueryBuilder('user')
              .select('COUNT(user.id)', 'count')
              .where('user.isActive = :isActive', { isActive: true })
              .andWhere('user.role = :role', { role: UserRole.EMPLOYEE })
              .andWhere(
                'NOT EXISTS (SELECT 1 FROM company_memberships membership WHERE membership.user_id = user.id)',
              )
              .getRawOne<{ count: string }>()
              .then((result) => Number(result?.count ?? 0)),
        this.getRevenueByDay(actor, periodStartIso, periodEndIso, employeeId, operationType),
        this.getEmployeePerformance(actor, periodStartIso, periodEndIso, employeeId, operationType),
        operationType === 'PRINTING'
          ? Promise.resolve([])
          : this.getRecentSales(actor, periodStartIso, periodEndIso, employeeId),
        operationType === 'SALE'
          ? Promise.resolve([])
          : this.getRecentPrintingJobs(actor, periodStartIso, periodEndIso, employeeId),
      ]);

    const recentOperations = [...recentSales, ...recentJobs]
      .sort((left, right) => right.timestamp.localeCompare(left.timestamp))
      .slice(0, 8)
      .map(({ timestamp, ...operation }) => ({
        ...operation,
        amount:
          hasPermission(actor.role, undefined, PermissionCode.dashboardFinancialsRead)
            ? operation.amount
            : null,
        timestamp,
      }));

    return {
      periodStart: periodStartIso,
      sales: {
        count: Number(salesSummary?.count ?? 0),
        revenue:
          hasPermission(actor.role, undefined, PermissionCode.dashboardFinancialsRead)
            ? salesSummary?.revenue ?? '0.00'
            : null,
      },
      printing: {
        count: Number(printingSummary?.count ?? 0),
        revenue:
          hasPermission(actor.role, undefined, PermissionCode.dashboardFinancialsRead)
            ? printingSummary?.revenue ?? '0.00'
            : null,
        openCount: Number(printingSummary?.openCount ?? 0),
      },
      activeEmployees,
      revenueByDay,
      topEmployees: performance,
      recentOperations,
    };
  }

  async getStatistics(
    actor: AuthenticatedUser,
    fromInput?: string,
    toInput?: string,
    employeeId?: string,
    operationType?: string,
    company?: CompanyRequestContext,
  ): Promise<{
    from: string;
    to: string;
    sales: { count: number; revenue: string | null };
    printing: { count: number; revenue: string | null; openCount: number };
    employees: EmployeePerformance[];
    revenueByDay: RevenueDay[];
  }> {
    if (company) {
      return this.getCompanyStatistics(
        actor,
        company,
        fromInput,
        toInput,
        employeeId,
        operationType,
      );
    }

    if (operationType && !['SALE', 'PRINTING'].includes(operationType)) {
      throw new BadRequestException('Le type d’opération est invalide.');
    }
    const to = toInput ? new Date(toInput) : new Date();
    const from = fromInput
      ? new Date(fromInput)
      : new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), 1));
    if (
      Number.isNaN(from.getTime()) ||
      Number.isNaN(to.getTime()) ||
      from > to
    ) {
      throw new BadRequestException(
        'La période statistique demandée est invalide.',
      );
    }
    const fromIso = from.toISOString();
    const toIso = new Date(to.getTime() + 24 * 60 * 60 * 1000).toISOString();
    const salesQuery = this.sales
      .createQueryBuilder('sale')
      .select('COUNT(sale.id)', 'count')
      .addSelect('COALESCE(SUM(sale.total), 0)', 'revenue')
      .where('sale.createdAt >= :from AND sale.createdAt < :to', {
        from: fromIso,
        to: toIso,
      })
      .andWhere('sale.status = :status', { status: SaleStatus.PAID })
      .andWhere('sale.companyId IS NULL');
    const printingQuery = this.printingJobs
      .createQueryBuilder('job')
      .select(
        'COUNT(job.id) FILTER (WHERE job.status IN (:...completedStatuses))',
        'count',
      )
      .addSelect(
        'COUNT(job.id) FILTER (WHERE job.status IN (:...openStatuses))',
        'openCount',
      )
      .addSelect(
        'COALESCE(SUM(job.price) FILTER (WHERE job.status IN (:...completedStatuses)), 0)',
        'revenue',
      )
      .where('job.createdAt >= :from AND job.createdAt < :to', {
        from: fromIso,
        to: toIso,
      })
      .andWhere('job.companyId IS NULL')
      .setParameters({
        completedStatuses: [
          PrintingJobStatus.COMPLETED,
          PrintingJobStatus.DELIVERED,
        ],
        openStatuses: [PrintingJobStatus.PENDING, PrintingJobStatus.IN_PROGRESS],
      });

    if (!hasPermission(actor.role, undefined, PermissionCode.salesReadAll)) {
      salesQuery.andWhere('sale.employeeId = :employeeId', {
        employeeId: actor.id,
      });
      printingQuery.andWhere('job.employeeId = :employeeId', {
        employeeId: actor.id,
      });
    } else if (employeeId) {
      salesQuery.andWhere('sale.employeeId = :selectedEmployeeId', {
        selectedEmployeeId: employeeId,
      });
      printingQuery.andWhere('job.employeeId = :selectedEmployeeId', {
        selectedEmployeeId: employeeId,
      });
    }
    if (operationType === 'PRINTING') {
      salesQuery.andWhere('1 = 0');
    } else if (operationType === 'SALE') {
      printingQuery.andWhere('1 = 0');
    }
    const [sales, printing, employees, revenueByDay] = await Promise.all([
      salesQuery.getRawOne<{ count: string; revenue: string }>(),
      printingQuery.getRawOne<{
        count: string;
        revenue: string;
        openCount: string;
      }>(),
      this.getEmployeePerformance(actor, fromIso, toIso, employeeId, operationType),
      this.getRevenueByDay(actor, fromIso, toIso, employeeId, operationType),
    ]);

    return {
      from: from.toISOString().slice(0, 10),
      to: to.toISOString().slice(0, 10),
      sales: {
        count: Number(sales?.count ?? 0),
        revenue: hasPermission(actor.role, undefined, PermissionCode.dashboardFinancialsRead)
          ? sales?.revenue ?? '0.00'
          : null,
      },
      printing: {
        count: Number(printing?.count ?? 0),
        revenue:
          hasPermission(actor.role, undefined, PermissionCode.dashboardFinancialsRead)
            ? printing?.revenue ?? '0.00'
            : null,
        openCount: Number(printing?.openCount ?? 0),
      },
      employees,
      revenueByDay,
    };
  }

  private async getCompanySummary(
    actor: AuthenticatedUser,
    company: CompanyRequestContext,
    fromInput?: string,
    toInput?: string,
    employeeId?: string,
    operationType?: string,
  ): Promise<{
    periodStart: string;
    sales: { count: number; revenue: string | null };
    printing: { count: number; revenue: string | null; openCount: number };
    activeEmployees: number;
    revenueByDay: RevenueDay[];
    topEmployees: EmployeePerformance[];
    recentOperations: Array<Record<string, string | number | null>>;
  }> {
    if (operationType && !['SALE', 'PRINTING'].includes(operationType)) {
      throw new BadRequestException('Le type d’opération est invalide.');
    }
    const range = this.companyDateRange(fromInput, toInput);
    const employeeFilter = await this.companyEmployeeFilter(
      actor,
      company,
      employeeId,
    );
    const [salesAnalytics, printingAnalytics] = await Promise.all([
      this.getCompanySalesAnalytics(
        actor,
        company,
        company.companyId,
        range.from,
        range.to,
        employeeFilter,
        operationType,
      ),
      this.getCompanyPrintingAnalytics(
        actor,
        company,
        company.companyId,
        range.from,
        range.to,
        employeeFilter,
        operationType,
      ),
    ]);
    const recentQuery = this.sales
      .createQueryBuilder('sale')
      .innerJoin('sale.employee', 'employee')
      .select('sale.reference', 'reference')
      .addSelect('sale.total', 'amount')
      .addSelect('sale.status', 'status')
      .addSelect('sale.createdAt', 'timestamp')
      .addSelect("CONCAT(employee.firstName, ' ', employee.lastName)", 'employee')
      .where('sale.companyId = :companyId', { companyId: company.companyId })
      .andWhere('sale.createdAt >= :from AND sale.createdAt < :to', {
        from: range.from,
        to: range.to,
      })
      .orderBy('sale.createdAt', 'DESC')
      .take(8);
    if (employeeFilter) {
      recentQuery.andWhere('sale.employeeId = :employeeId', {
        employeeId: employeeFilter,
      });
    }
    const recentPrintingQuery = this.printingJobs
      .createQueryBuilder('job')
      .innerJoin('job.employee', 'employee')
      .select('job.reference', 'reference')
      .addSelect('job.price', 'amount')
      .addSelect('job.status', 'status')
      .addSelect('job.createdAt', 'timestamp')
      .addSelect("CONCAT(employee.firstName, ' ', employee.lastName)", 'employee')
      .where('job.companyId = :companyId', { companyId: company.companyId })
      .andWhere('job.createdAt >= :from AND job.createdAt < :to', {
        from: range.from,
        to: range.to,
      })
      .orderBy('job.createdAt', 'DESC')
      .take(8);
    if (employeeFilter) {
      recentPrintingQuery.andWhere('job.employeeId = :employeeId', {
        employeeId: employeeFilter,
      });
    }
    const [recentSales, recentJobs, activeEmployees] = await Promise.all([
      operationType === 'PRINTING'
        ? Promise.resolve([])
        : recentQuery.getRawMany<{
            reference: string;
            amount: string;
            status: string;
            timestamp: Date | string;
            employee: string;
          }>(),
      operationType === 'SALE'
        ? Promise.resolve([])
        : recentPrintingQuery.getRawMany<{
            reference: string;
            amount: string;
            status: string;
            timestamp: Date | string;
            employee: string;
          }>(),
      this.memberships
        .createQueryBuilder('membership')
        .innerJoin('membership.roleDefinition', 'roleDefinition')
        .where('membership.companyId = :companyId', {
          companyId: company.companyId,
        })
        .andWhere('membership.status = :status', {
          status: MembershipStatus.ACTIVE,
        })
        .andWhere('roleDefinition.isPrimaryOwner = :isPrimaryOwner', {
          isPrimaryOwner: false,
        })
        .getCount(),
    ]);

    const combinedOperations = [
      ...recentSales.map((sale) => ({
        reference: sale.reference,
        amount: hasPermission(actor.role, company, PermissionCode.dashboardFinancialsRead)
          ? sale.amount
          : null,
        status: sale.status,
        timestamp: new Date(sale.timestamp).toISOString(),
        employee: sale.employee,
        type: 'Vente',
      })),
      ...recentJobs.map((job) => ({
        reference: job.reference,
        amount: hasPermission(actor.role, company, PermissionCode.dashboardFinancialsRead)
          ? job.amount
          : null,
        status: job.status,
        timestamp: new Date(job.timestamp).toISOString(),
        employee: job.employee,
        type: 'Prestation',
      })),
    ]
      .sort((left, right) => right.timestamp.localeCompare(left.timestamp))
      .slice(0, 8);

    return {
      periodStart: range.from,
      sales: salesAnalytics.sales,
      printing: printingAnalytics.printing,
      activeEmployees,
      revenueByDay: this.combineCompanyRevenueByDay(
        salesAnalytics.revenueByDay,
        printingAnalytics.revenueByDay,
        actor,
        company,
      ),
      topEmployees: this.combineCompanyEmployeePerformance(
        salesAnalytics.employees,
        printingAnalytics.employees,
        actor,
        company,
      ),
      recentOperations: combinedOperations,
    };
  }

  private async getCompanyStatistics(
    actor: AuthenticatedUser,
    company: CompanyRequestContext,
    fromInput?: string,
    toInput?: string,
    employeeId?: string,
    operationType?: string,
  ): Promise<{
    from: string;
    to: string;
    sales: { count: number; revenue: string | null };
    printing: { count: number; revenue: string | null; openCount: number };
    employees: EmployeePerformance[];
    revenueByDay: RevenueDay[];
  }> {
    if (operationType && !['SALE', 'PRINTING'].includes(operationType)) {
      throw new BadRequestException('Le type d’opération est invalide.');
    }
    const range = this.companyDateRange(fromInput, toInput);
    const employeeFilter = await this.companyEmployeeFilter(
      actor,
      company,
      employeeId,
    );
    const [salesAnalytics, printingAnalytics] = await Promise.all([
      this.getCompanySalesAnalytics(
        actor,
        company,
        company.companyId,
        range.from,
        range.to,
        employeeFilter,
        operationType,
      ),
      this.getCompanyPrintingAnalytics(
        actor,
        company,
        company.companyId,
        range.from,
        range.to,
        employeeFilter,
        operationType,
      ),
    ]);
    return {
      from: range.from.slice(0, 10),
      to: range.toDisplay,
      sales: salesAnalytics.sales,
      printing: printingAnalytics.printing,
      employees: this.combineCompanyEmployeePerformance(
        salesAnalytics.employees,
        printingAnalytics.employees,
        actor,
        company,
      ),
      revenueByDay: this.combineCompanyRevenueByDay(
        salesAnalytics.revenueByDay,
        printingAnalytics.revenueByDay,
        actor,
        company,
      ),
    };
  }

  private async getCompanySalesAnalytics(
    actor: AuthenticatedUser,
    company: CompanyRequestContext,
    companyId: string,
    from: string,
    to: string,
    employeeId?: string,
    operationType?: string,
  ): Promise<{
    sales: { count: number; revenue: string | null };
    employees: EmployeePerformance[];
    revenueByDay: RevenueDay[];
  }> {
    const salesSummaryQuery = this.sales
      .createQueryBuilder('sale')
      .select('COUNT(sale.id)', 'count')
      .addSelect('COALESCE(SUM(sale.total), 0)', 'revenue')
      .where('sale.companyId = :companyId', { companyId })
      .andWhere('sale.createdAt >= :from AND sale.createdAt < :to', {
        from,
        to,
      })
      .andWhere('sale.status = :status', { status: SaleStatus.PAID });
    const revenueByDayQuery = this.sales
      .createQueryBuilder('sale')
      .select("TO_CHAR(sale.createdAt AT TIME ZONE 'UTC', 'YYYY-MM-DD')", 'date')
      .addSelect('SUM(sale.total)', 'amount')
      .addSelect('COUNT(sale.id)', 'count')
      .where('sale.companyId = :companyId', { companyId })
      .andWhere('sale.createdAt >= :from AND sale.createdAt < :to', {
        from,
        to,
      })
      .andWhere('sale.status = :status', { status: SaleStatus.PAID })
      .groupBy("TO_CHAR(sale.createdAt AT TIME ZONE 'UTC', 'YYYY-MM-DD')")
      .orderBy("TO_CHAR(sale.createdAt AT TIME ZONE 'UTC', 'YYYY-MM-DD')", 'ASC');
    const employeesQuery = this.sales
      .createQueryBuilder('sale')
      .innerJoin('sale.employee', 'employee')
      .select('employee.id', 'id')
      .addSelect("CONCAT(employee.firstName, ' ', employee.lastName)", 'name')
      .addSelect('COUNT(sale.id)', 'salesCount')
      .addSelect('COALESCE(SUM(sale.total), 0)', 'salesRevenue')
      .where('sale.companyId = :companyId', { companyId })
      .andWhere('sale.createdAt >= :from AND sale.createdAt < :to', {
        from,
        to,
      })
      .andWhere('sale.status = :status', { status: SaleStatus.PAID })
      .groupBy('employee.id')
      .addGroupBy('employee.firstName')
      .addGroupBy('employee.lastName')
      .orderBy('COUNT(sale.id)', 'DESC')
      .take(10);
    if (operationType === 'PRINTING') {
      for (const query of [
        salesSummaryQuery,
        revenueByDayQuery,
        employeesQuery,
      ]) {
        query.andWhere('1 = 0');
      }
    }
    for (const query of [
      salesSummaryQuery,
      revenueByDayQuery,
      employeesQuery,
    ]) {
      if (employeeId) {
        query.andWhere('sale.employeeId = :employeeId', { employeeId });
      } else if (
        !hasPermission(actor.role, company, PermissionCode.salesReadAll)
      ) {
        query.andWhere('sale.employeeId = :employeeId', {
          employeeId: actor.id,
        });
      }
    }
    const [summary, days, employeeRows] = await Promise.all([
      salesSummaryQuery.getRawOne<{ count: string; revenue: string }>(),
      revenueByDayQuery.getRawMany<{
        date: string;
        amount: string;
        count: string;
      }>(),
      employeesQuery.getRawMany<{
        id: string;
        name: string;
        salesCount: string;
        salesRevenue: string;
      }>(),
    ]);
    const canViewRevenue = hasPermission(
      actor.role,
      company,
      PermissionCode.dashboardFinancialsRead,
    );
    return {
      sales: {
        count: Number(summary?.count ?? 0),
        revenue: canViewRevenue ? summary?.revenue ?? '0.00' : null,
      },
      employees: employeeRows.map((employee) => ({
        id: employee.id,
        name: employee.name,
        salesCount: Number(employee.salesCount),
        salesRevenue: canViewRevenue ? employee.salesRevenue : null,
        printingJobs: 0,
      })),
      revenueByDay: days.map((row) => ({
        date: row.date,
        amount: canViewRevenue ? row.amount : null,
        salesCount: Number(row.count),
      })),
    };
  }

  private async getCompanyPrintingAnalytics(
    actor: AuthenticatedUser,
    company: CompanyRequestContext,
    companyId: string,
    from: string,
    to: string,
    employeeId?: string,
    operationType?: string,
  ): Promise<{
    printing: { count: number; revenue: string | null; openCount: number };
    employees: EmployeePerformance[];
    revenueByDay: RevenueDay[];
  }> {
    if (operationType === 'SALE') {
      return {
        printing: {
          count: 0,
          revenue: hasPermission(actor.role, company, PermissionCode.dashboardFinancialsRead)
            ? '0.00'
            : null,
          openCount: 0,
        },
        employees: [],
        revenueByDay: [],
      };
    }
    const jobsSummaryQuery = this.printingJobs
      .createQueryBuilder('job')
      .select(
        'COUNT(job.id) FILTER (WHERE job.status NOT IN (:...excludedStatuses))',
        'count',
      )
      .addSelect(
        'COALESCE(SUM(job.price) FILTER (WHERE job.status IN (:...completedStatuses)), 0)',
        'revenue',
      )
      .addSelect(
        'COUNT(job.id) FILTER (WHERE job.status IN (:...openStatuses))',
        'openCount',
      )
      .where('job.companyId = :companyId', { companyId })
      .andWhere('job.createdAt >= :from AND job.createdAt < :to', {
        from,
        to,
      })
      .setParameters({
        excludedStatuses: [
          PrintingJobStatus.CANCELLED,
          PrintingJobStatus.REFUNDED,
        ],
        completedStatuses: [
          PrintingJobStatus.COMPLETED,
          PrintingJobStatus.DELIVERED,
        ],
        openStatuses: [
          PrintingJobStatus.PENDING,
          PrintingJobStatus.IN_PROGRESS,
        ],
      });
    const jobsByDayQuery = this.printingJobs
      .createQueryBuilder('job')
      .select("TO_CHAR(job.createdAt AT TIME ZONE 'UTC', 'YYYY-MM-DD')", 'date')
      .addSelect('SUM(job.price)', 'amount')
      .addSelect('COUNT(job.id)', 'count')
      .where('job.companyId = :companyId', { companyId })
      .andWhere('job.createdAt >= :from AND job.createdAt < :to', {
        from,
        to,
      })
      .andWhere('job.status IN (:...completedStatuses)', {
        completedStatuses: [
          PrintingJobStatus.COMPLETED,
          PrintingJobStatus.DELIVERED,
        ],
      })
      .groupBy("TO_CHAR(job.createdAt AT TIME ZONE 'UTC', 'YYYY-MM-DD')")
      .orderBy("TO_CHAR(job.createdAt AT TIME ZONE 'UTC', 'YYYY-MM-DD')", 'ASC');
    const employeesQuery = this.printingJobs
      .createQueryBuilder('job')
      .innerJoin('job.employee', 'employee')
      .select('employee.id', 'id')
      .addSelect("CONCAT(employee.firstName, ' ', employee.lastName)", 'name')
      .addSelect('COUNT(job.id)', 'printingJobs')
      .where('job.companyId = :companyId', { companyId })
      .andWhere('job.createdAt >= :from AND job.createdAt < :to', {
        from,
        to,
      })
      .andWhere('job.status NOT IN (:...excludedStatuses)', {
        excludedStatuses: [
          PrintingJobStatus.CANCELLED,
          PrintingJobStatus.REFUNDED,
        ],
      })
      .groupBy('employee.id')
      .addGroupBy('employee.firstName')
      .addGroupBy('employee.lastName');
    for (const query of [jobsSummaryQuery, jobsByDayQuery, employeesQuery]) {
      if (employeeId) {
        query.andWhere('job.employeeId = :employeeId', { employeeId });
      }
    }
    const [summary, dayRows, employeeRows] = await Promise.all([
      jobsSummaryQuery.getRawOne<{
        count: string;
        revenue: string;
        openCount: string;
      }>(),
      jobsByDayQuery.getRawMany<{
        date: string;
        amount: string;
        count: string;
      }>(),
      employeesQuery.getRawMany<{
        id: string;
        name: string;
        printingJobs: string;
      }>(),
    ]);
    return {
      printing: {
        count: Number(summary?.count ?? 0),
        revenue:
          hasPermission(actor.role, company, PermissionCode.dashboardFinancialsRead)
            ? fromMinorUnits(toMinorUnits(summary?.revenue ?? '0.00'))
            : null,
        openCount: Number(summary?.openCount ?? 0),
      },
      employees: employeeRows.map((employee) => ({
        id: employee.id,
        name: employee.name,
        salesCount: 0,
        salesRevenue: hasPermission(actor.role, company, PermissionCode.dashboardFinancialsRead)
          ? '0.00'
          : null,
        printingJobs: Number(employee.printingJobs),
      })),
      revenueByDay: dayRows.map((row) => ({
        date: row.date,
        amount: hasPermission(actor.role, company, PermissionCode.dashboardFinancialsRead)
          ? row.amount
          : null,
        salesCount: Number(row.count),
      })),
    };
  }

  private combineCompanyEmployeePerformance(
    sales: EmployeePerformance[],
    printing: EmployeePerformance[],
    actor: AuthenticatedUser,
    company: CompanyRequestContext,
  ): EmployeePerformance[] {
    const employees = new Map(
      sales.map((employee) => [employee.id, { ...employee }]),
    );
    for (const employee of printing) {
      const current = employees.get(employee.id) ?? {
        ...employee,
        salesRevenue: hasPermission(actor.role, company, PermissionCode.dashboardFinancialsRead)
          ? '0.00'
          : null,
      };
      current.printingJobs = employee.printingJobs;
      employees.set(employee.id, current);
    }
    return [...employees.values()]
      .sort(
        (left, right) =>
          right.salesCount +
          right.printingJobs -
          (left.salesCount + left.printingJobs),
      )
      .slice(0, 10);
  }

  private combineCompanyRevenueByDay(
    sales: RevenueDay[],
    printing: RevenueDay[],
    actor: AuthenticatedUser,
    company: CompanyRequestContext,
  ): RevenueDay[] {
    const totals = new Map<string, { amount: bigint; count: number }>();
    for (const row of [...sales, ...printing]) {
      const total = totals.get(row.date) ?? { amount: 0n, count: 0 };
      if (row.amount !== null) total.amount += toMinorUnits(row.amount);
      total.count += row.salesCount;
      totals.set(row.date, total);
    }
    return [...totals]
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([date, total]) => ({
        date,
        amount:
          hasPermission(actor.role, company, PermissionCode.dashboardFinancialsRead)
            ? fromMinorUnits(total.amount)
            : null,
        salesCount: total.count,
      }));
  }

  private async companyEmployeeFilter(
    actor: AuthenticatedUser,
    company: CompanyRequestContext,
    employeeId?: string,
  ): Promise<string | undefined> {
    if (!hasPermission(actor.role, company, PermissionCode.salesReadAll)) {
      if (employeeId && employeeId !== actor.id) {
        throw new BadRequestException(
          'Vous ne pouvez consulter que vos propres statistiques.',
        );
      }
      return actor.id;
    }
    if (!employeeId) return undefined;
    const membership = await this.memberships.findOneBy({
      companyId: company.companyId,
      userId: employeeId,
      status: MembershipStatus.ACTIVE,
    });
    if (!membership) {
      throw new BadRequestException(
        'L’employé sélectionné n’appartient pas à cette entreprise.',
      );
    }
    return employeeId;
  }

  private companyDateRange(
    fromInput?: string,
    toInput?: string,
  ): { from: string; to: string; toDisplay: string } {
    const now = new Date();
    const from = fromInput
      ? new Date(`${fromInput}T00:00:00.000Z`)
      : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const toDate = toInput ? new Date(`${toInput}T00:00:00.000Z`) : now;
    const to = toInput
      ? new Date(toDate.getTime() + 24 * 60 * 60 * 1000)
      : new Date(now.getTime() + 1);
    if (
      Number.isNaN(from.getTime()) ||
      Number.isNaN(to.getTime()) ||
      from >= to
    ) {
      throw new BadRequestException(
        'La période du tableau de bord est invalide.',
      );
    }
    return {
      from: from.toISOString(),
      to: to.toISOString(),
      toDisplay: (toInput ? toDate : now).toISOString().slice(0, 10),
    };
  }

  private async getRevenueByDay(
    actor: AuthenticatedUser,
    from: string,
    to?: string,
    selectedEmployeeId?: string,
    operationType?: string,
  ): Promise<RevenueDay[]> {
    const salesQuery = operationType === 'PRINTING'
      ? null
      : this.sales
          .createQueryBuilder('sale')
          .select("TO_CHAR(sale.createdAt AT TIME ZONE 'UTC', 'YYYY-MM-DD')", 'date')
          .addSelect('SUM(sale.total)', 'amount')
          .addSelect('COUNT(sale.id)', 'count')
          .where('sale.createdAt >= :from', { from })
          .andWhere('sale.status = :status', { status: SaleStatus.PAID })
          .andWhere('sale.companyId IS NULL')
          .groupBy("TO_CHAR(sale.createdAt AT TIME ZONE 'UTC', 'YYYY-MM-DD')")
          .orderBy("TO_CHAR(sale.createdAt AT TIME ZONE 'UTC', 'YYYY-MM-DD')", 'ASC');
    if (salesQuery) {
      if (to) salesQuery.andWhere('sale.createdAt < :to', { to });
      if (actor.role === UserRole.EMPLOYEE) {
        salesQuery.andWhere('sale.employeeId = :employeeId', { employeeId: actor.id });
      } else if (selectedEmployeeId) {
        salesQuery.andWhere('sale.employeeId = :employeeId', { employeeId: selectedEmployeeId });
      }
    }

    const printingQuery = operationType === 'SALE'
      ? null
      : this.printingJobs
        .createQueryBuilder('job')
        .select("TO_CHAR(job.createdAt AT TIME ZONE 'UTC', 'YYYY-MM-DD')", 'date')
        .addSelect('SUM(job.price)', 'amount')
        .addSelect('COUNT(job.id)', 'count')
        .where('job.createdAt >= :from', { from })
        .andWhere('job.companyId IS NULL')
        .andWhere('job.status IN (:...statuses)', {
          statuses: [PrintingJobStatus.COMPLETED, PrintingJobStatus.DELIVERED],
        })
        .groupBy("TO_CHAR(job.createdAt AT TIME ZONE 'UTC', 'YYYY-MM-DD')")
        .orderBy("TO_CHAR(job.createdAt AT TIME ZONE 'UTC', 'YYYY-MM-DD')", 'ASC');
    if (printingQuery) {
      if (to) printingQuery.andWhere('job.createdAt < :to', { to });
      if (actor.role === UserRole.EMPLOYEE) {
        printingQuery.andWhere('job.employeeId = :employeeId', { employeeId: actor.id });
      } else if (selectedEmployeeId) {
        printingQuery.andWhere('job.employeeId = :employeeId', { employeeId: selectedEmployeeId });
      }
    }
    const [sales, printing] = await Promise.all([
      salesQuery?.getRawMany<{ date: string; amount: string; count: string }>() ?? [],
      printingQuery?.getRawMany<{ date: string; amount: string; count: string }>() ?? [],
    ]);
    const totals = new Map<string, { amount: bigint; count: number }>();
    for (const row of [...sales, ...printing]) {
      const current = totals.get(row.date) ?? { amount: 0n, count: 0 };
      current.amount += toMinorUnits(row.amount);
      current.count += Number(row.count);
      totals.set(row.date, current);
    }
    return [...totals].sort(([left], [right]) => left.localeCompare(right)).map(([date, total]) => ({
      date,
      amount: actor.role === UserRole.ADMIN ? fromMinorUnits(total.amount) : null,
      salesCount: total.count,
    }));
  }

  private async getEmployeePerformance(
    actor: AuthenticatedUser,
    from: string,
    to?: string,
    selectedEmployeeId?: string,
    operationType?: string,
  ): Promise<EmployeePerformance[]> {
    const salesQuery = this.sales
      .createQueryBuilder('sale')
      .innerJoin('sale.employee', 'employee')
      .select('employee.id', 'id')
      .addSelect("CONCAT(employee.firstName, ' ', employee.lastName)", 'name')
      .addSelect('COUNT(sale.id)', 'salesCount')
      .addSelect('COALESCE(SUM(sale.total), 0)', 'salesRevenue')
      .where('sale.createdAt >= :from', { from })
      .andWhere('sale.status = :status', { status: SaleStatus.PAID })
      .andWhere('sale.companyId IS NULL')
      .groupBy('employee.id')
      .addGroupBy('employee.firstName')
      .addGroupBy('employee.lastName');
    const jobsQuery = this.printingJobs
      .createQueryBuilder('job')
      .innerJoin('job.employee', 'employee')
      .select('employee.id', 'id')
      .addSelect("CONCAT(employee.firstName, ' ', employee.lastName)", 'name')
      .addSelect('COUNT(job.id)', 'printingJobs')
      .where('job.createdAt >= :from', { from })
      .andWhere('job.companyId IS NULL')
      .andWhere('job.status != :cancelledStatus', {
        cancelledStatus: PrintingJobStatus.CANCELLED,
      })
      .andWhere('job.status != :refundedStatus', {
        refundedStatus: PrintingJobStatus.REFUNDED,
      })
      .groupBy('employee.id')
      .addGroupBy('employee.firstName')
      .addGroupBy('employee.lastName');
    if (to) {
      salesQuery.andWhere('sale.createdAt < :to', { to });
      jobsQuery.andWhere('job.createdAt < :to', { to });
    }
    if (actor.role === UserRole.EMPLOYEE) {
      salesQuery.andWhere('sale.employeeId = :employeeId', {
        employeeId: actor.id,
      });
      jobsQuery.andWhere('job.employeeId = :employeeId', {
        employeeId: actor.id,
      });
    }

    if (actor.role !== UserRole.EMPLOYEE && selectedEmployeeId) {
      salesQuery.andWhere('sale.employeeId = :selectedEmployeeId', { selectedEmployeeId });
      jobsQuery.andWhere('job.employeeId = :selectedEmployeeId', { selectedEmployeeId });
    }
    const [sales, jobs] = await Promise.all([
      operationType === 'PRINTING'
        ? Promise.resolve([])
        : salesQuery.getRawMany<{
        id: string;
        name: string;
        salesCount: string;
        salesRevenue: string;
      }>(),
      operationType === 'SALE'
        ? Promise.resolve([])
        : jobsQuery.getRawMany<{
        id: string;
        name: string;
        printingJobs: string;
      }>(),
    ]);
    const performance = new Map<string, EmployeePerformance>();
    for (const sale of sales) {
      performance.set(sale.id, {
        id: sale.id,
        name: sale.name,
        salesCount: Number(sale.salesCount),
        salesRevenue: sale.salesRevenue,
        printingJobs: 0,
      });
    }
    for (const job of jobs) {
      const employee = performance.get(job.id) ?? {
        id: job.id,
        name: job.name,
        salesCount: 0,
        salesRevenue: '0.00',
        printingJobs: 0,
      };
      employee.printingJobs = Number(job.printingJobs);
      performance.set(job.id, employee);
    }
    const sorted = [...performance.values()]
      .sort((left, right) =>
        Number(right.salesRevenue) - Number(left.salesRevenue) ||
        right.printingJobs - left.printingJobs,
      )
      .slice(0, 10);
    return sorted.map((employee) => ({
      ...employee,
      salesRevenue:
        actor.role === UserRole.ADMIN ? employee.salesRevenue : null,
    }));
  }

  private async getRecentSales(
    actor: AuthenticatedUser,
    from: string,
    to: string,
    selectedEmployeeId?: string,
  ): Promise<Array<Record<string, string>>> {
    const query = this.sales
      .createQueryBuilder('sale')
      .innerJoin('sale.employee', 'employee')
      .select('sale.reference', 'reference')
      .addSelect('sale.total', 'amount')
      .addSelect('sale.status', 'status')
      .addSelect('sale.createdAt', 'timestamp')
      .addSelect("CONCAT(employee.firstName, ' ', employee.lastName)", 'employee')
      .where('sale.createdAt >= :from AND sale.createdAt < :to', { from, to })
      .andWhere('sale.companyId IS NULL')
      .orderBy('sale.createdAt', 'DESC')
      .take(8);
    if (actor.role === UserRole.EMPLOYEE) {
      query.andWhere('sale.employeeId = :employeeId', { employeeId: actor.id });
    } else if (selectedEmployeeId) {
      query.andWhere('sale.employeeId = :selectedEmployeeId', {
        selectedEmployeeId,
      });
    }
    return (await query.getRawMany()).map((row) => ({
      ...row,
      type: 'Vente',
    }));
  }

  private async getRecentPrintingJobs(
    actor: AuthenticatedUser,
    from: string,
    to: string,
    selectedEmployeeId?: string,
  ): Promise<Array<Record<string, string>>> {
    const query = this.printingJobs
      .createQueryBuilder('job')
      .innerJoin('job.employee', 'employee')
      .select('job.reference', 'reference')
      .addSelect('job.price', 'amount')
      .addSelect('job.status', 'status')
      .addSelect('job.createdAt', 'timestamp')
      .addSelect("CONCAT(employee.firstName, ' ', employee.lastName)", 'employee')
      .where('job.createdAt >= :from AND job.createdAt < :to', { from, to })
      .andWhere('job.companyId IS NULL')
      .orderBy('job.createdAt', 'DESC')
      .take(8);
    if (actor.role === UserRole.EMPLOYEE) {
      query.andWhere('job.employeeId = :employeeId', { employeeId: actor.id });
    } else if (selectedEmployeeId) {
      query.andWhere('job.employeeId = :selectedEmployeeId', {
        selectedEmployeeId,
      });
    }
    return (await query.getRawMany()).map((row) => ({
      ...row,
      type: 'Prestation',
    }));
  }
}
