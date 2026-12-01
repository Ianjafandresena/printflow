import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DashboardService } from './dashboard.service.js';
import { PrintingJob } from '../printing/entities/printing-job.entity.js';
import { Sale } from '../sales/entities/sale.entity.js';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../users/user-role.enum.js';
import { CompanyMembership } from '../companies/entities/company-membership.entity.js';
import { MembershipRole } from '../companies/company.enums.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';

function createQueryBuilder(resultOne?: unknown, resultMany: unknown[] = []) {
  const builder = {
    addGroupBy: vi.fn(),
    addSelect: vi.fn(),
    andWhere: vi.fn(),
    groupBy: vi.fn(),
    innerJoin: vi.fn(),
    orderBy: vi.fn(),
    select: vi.fn(),
    setParameter: vi.fn(),
    setParameters: vi.fn(),
    take: vi.fn(),
    where: vi.fn(),
    getRawOne: vi.fn().mockResolvedValue(resultOne),
    getRawMany: vi.fn().mockResolvedValue(resultMany),
  };
  for (const method of [
    'addGroupBy',
    'addSelect',
    'andWhere',
    'groupBy',
    'innerJoin',
    'orderBy',
    'select',
    'setParameter',
    'setParameters',
    'take',
    'where',
  ] as const) {
    builder[method].mockReturnValue(builder);
  }
  return builder;
}

describe('DashboardService', () => {
  it('omits revenue figures from statistics for non-administrator roles', async () => {
    const salesQueries = [
      createQueryBuilder({ count: '2', revenue: '1200.00' }),
      createQueryBuilder(undefined, [{
        id: 'employee-1',
        name: 'Employé',
        salesCount: '2',
        salesRevenue: '1200.00',
      }]),
      createQueryBuilder(undefined, [{
        date: '2026-11-25',
        amount: '1200.00',
        count: '2',
      }]),
    ];
    const printingQueries = [
      createQueryBuilder({ count: '1', revenue: '300.00', openCount: '1' }),
      createQueryBuilder(undefined, [{
        id: 'employee-1',
        name: 'Employé',
        printingJobs: '1',
      }]),
      createQueryBuilder(undefined, [{
        date: '2026-11-25',
        amount: '300.00',
        count: '1',
      }]),
    ];
    let salesQueryIndex = 0;
    let printingQueryIndex = 0;
    const repositories = {
      sales: {
        createQueryBuilder: vi.fn(() => salesQueries[salesQueryIndex++]),
      },
      printing: {
        createQueryBuilder: vi.fn(() => printingQueries[printingQueryIndex++]),
      },
      users: {},
      memberships: {
        createQueryBuilder: vi.fn(),
        findOneBy: vi.fn(),
      },
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        { provide: getRepositoryToken(Sale), useValue: repositories.sales },
        { provide: getRepositoryToken(PrintingJob), useValue: repositories.printing },
        { provide: getRepositoryToken(User), useValue: repositories.users },
        { provide: getRepositoryToken(CompanyMembership), useValue: repositories.memberships },
      ],
    }).compile();
    const service = module.get(DashboardService);

    const result = await service.getStatistics(
      {
        id: 'manager-1',
        email: 'manager@example.com',
        firstName: 'Responsable',
        lastName: 'Test',
        role: UserRole.MANAGER,
      },
      '2026-11-01',
      '2026-11-26',
    );

    expect(result.sales).toEqual({ count: 2, revenue: null });
    expect(result.printing).toEqual({
      count: 1,
      revenue: null,
      openCount: 1,
    });
    expect(result.employees[0].salesRevenue).toBeNull();
    expect(result.revenueByDay[0]).toEqual({
      date: '2026-11-25',
      amount: null,
      salesCount: 3,
    });
  });

  it('limits company statistics to paid sales in the active company', async () => {
    const salesQueries = [
      createQueryBuilder({ count: '2', revenue: '1250.00' }),
      createQueryBuilder(undefined, [{
        date: '2026-11-25',
        amount: '1250.00',
        count: '2',
      }]),
      createQueryBuilder(undefined, [{
        id: 'employee-1',
        name: 'Employé',
        salesCount: '2',
        salesRevenue: '1250.00',
      }]),
    ];
    let salesQueryIndex = 0;
    const repositories = {
      sales: {
        createQueryBuilder: vi.fn(() => salesQueries[salesQueryIndex++]),
      },
      printing: {
        createQueryBuilder: vi.fn(() => {
          throw new Error('Company statistics must not query legacy printing jobs');
        }),
      },
      users: {},
      memberships: {
        createQueryBuilder: vi.fn(),
        findOneBy: vi.fn(),
      },
    };
    const module = await Test.createTestingModule({
      providers: [
        DashboardService,
        { provide: getRepositoryToken(Sale), useValue: repositories.sales },
        { provide: getRepositoryToken(PrintingJob), useValue: repositories.printing },
        { provide: getRepositoryToken(User), useValue: repositories.users },
        { provide: getRepositoryToken(CompanyMembership), useValue: repositories.memberships },
      ],
    }).compile();
    const service = module.get(DashboardService);
    const company: CompanyRequestContext = {
      companyId: 'company-a',
      companyName: 'Entreprise A',
      membershipId: 'membership-a',
      sessionId: 'session-a',
      userId: 'owner-a',
      role: MembershipRole.OWNER,
      permissions: ['sales.read.all', 'dashboard.financials.read'],
    };

    const result = await service.getStatistics(
      {
        id: 'owner-a',
        email: 'owner@example.test',
        firstName: 'Owner',
        lastName: 'A',
        role: UserRole.ADMIN,
      },
      '2026-11-01',
      '2026-11-30',
      undefined,
      'SALE',
      company,
    );

    expect(result.sales).toEqual({ count: 2, revenue: '1250.00' });
    expect(result.printing).toEqual({
      count: 0,
      revenue: '0.00',
      openCount: 0,
    });
    expect(result.employees[0].printingJobs).toBe(0);
    expect(salesQueries[0].where).toHaveBeenCalledWith(
      'sale.companyId = :companyId',
      { companyId: company.companyId },
    );
    expect(repositories.printing.createQueryBuilder).not.toHaveBeenCalled();
    await module.close();
  });

  it('rejects employee filters that do not belong to the active company', async () => {
    const module = await Test.createTestingModule({
      providers: [
        DashboardService,
        { provide: getRepositoryToken(Sale), useValue: { createQueryBuilder: vi.fn() } },
        { provide: getRepositoryToken(PrintingJob), useValue: { createQueryBuilder: vi.fn() } },
        { provide: getRepositoryToken(User), useValue: {} },
        {
          provide: getRepositoryToken(CompanyMembership),
          useValue: {
            findOneBy: vi.fn().mockResolvedValue(null),
            createQueryBuilder: vi.fn(),
          },
        },
      ],
    }).compile();
    const service = module.get(DashboardService);

    await expect(service.getStatistics(
      {
        id: 'manager-a',
        email: 'manager@example.test',
        firstName: 'Manager',
        lastName: 'A',
        role: UserRole.MANAGER,
      },
      '2026-11-01',
      '2026-11-30',
      'someone-else',
      'SALE',
      {
        companyId: 'company-a',
        companyName: 'Entreprise A',
        membershipId: 'membership-a',
        sessionId: 'session-a',
        userId: 'manager-a',
        role: MembershipRole.MANAGER,
      },
    )).rejects.toBeInstanceOf(BadRequestException);
    await module.close();
  });
});
