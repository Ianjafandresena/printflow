import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DashboardService } from './dashboard.service.js';
import { PrintingJob } from '../printing/entities/printing-job.entity.js';
import { Sale } from '../sales/entities/sale.entity.js';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../users/user-role.enum.js';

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
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        { provide: getRepositoryToken(Sale), useValue: repositories.sales },
        { provide: getRepositoryToken(PrintingJob), useValue: repositories.printing },
        { provide: getRepositoryToken(User), useValue: repositories.users },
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
});
