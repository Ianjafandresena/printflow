import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { UserRole } from '../users/user-role.enum.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { GlobalSearchService } from './global-search.service.js';

describe('GlobalSearchService', () => {
  it('returns tenant-scoped suggestions only for granted data permissions', async () => {
    const query = vi.fn()
      .mockResolvedValueOnce([{ id: 'product-a', label: 'Papier A4', detail: 'A4', secondary: 'Papeterie' }])
      .mockResolvedValueOnce([{ id: 'supplier-a', label: 'Papeterie A', detail: 'a@example.test', secondary: null }])
      .mockResolvedValueOnce([{ id: 'member-a', label: 'Alex Agent', detail: 'EMPLOYEE', secondary: 'alex@example.test' }]);
    const module = await Test.createTestingModule({
      providers: [
        GlobalSearchService,
        { provide: DataSource, useValue: { query } },
      ],
    }).compile();
    const service = module.get(GlobalSearchService);
    const company: CompanyRequestContext = {
      companyId: 'company-a',
      companyName: 'Entreprise A',
      membershipId: 'membership-a',
      sessionId: 'session-a',
      userId: 'owner-a',
      role: 'OWNER',
      permissions: ['products.read', 'suppliers.read', 'company.members.read'],
    };

    const results = await service.search(
      'pap',
      {
        id: 'owner-a',
        email: 'owner@example.test',
        firstName: 'Owner',
        lastName: 'A',
        role: UserRole.ADMIN,
      },
      company,
    );

    expect(results.map(({ kind }) => kind)).toEqual(['product', 'supplier', 'member']);
    expect(results[0].to).toContain('search=A4');
    expect(query).toHaveBeenCalledTimes(3);
    for (const [sql, values] of query.mock.calls) {
      expect(sql).toContain('company_id');
      expect(values).toEqual(['company-a', '%pap%']);
    }
    await module.close();
  });

  it('does not query the database for short terms or data without permissions', async () => {
    const query = vi.fn();
    const module = await Test.createTestingModule({
      providers: [
        GlobalSearchService,
        { provide: DataSource, useValue: { query } },
      ],
    }).compile();
    const service = module.get(GlobalSearchService);
    const actor = {
      id: 'employee-a',
      email: 'employee@example.test',
      firstName: 'Employee',
      lastName: 'A',
      role: UserRole.EMPLOYEE,
    };

    await expect(service.search('a', actor)).resolves.toEqual([]);
    await expect(service.search('pap', actor, {
      companyId: 'company-a',
      companyName: 'Entreprise A',
      membershipId: 'membership-a',
      sessionId: 'session-a',
      userId: 'employee-a',
      role: 'EMPLOYEE',
      permissions: [],
    })).resolves.toEqual([]);
    expect(query).not.toHaveBeenCalled();
    await module.close();
  });
});
