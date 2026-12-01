import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import { Company } from '../companies/entities/company.entity.js';
import { CompanyMembership } from '../companies/entities/company-membership.entity.js';
import { MembershipRole, MembershipStatus } from '../companies/company.enums.js';
import { Permission } from '../rbac/entities/permission.entity.js';
import { Role } from '../rbac/entities/role.entity.js';
import { RolePermission } from '../rbac/entities/role-permission.entity.js';
import { AuthService } from './auth.service.js';
import { PasswordResetMailerService } from './password-reset-mailer.service.js';

const databaseUrl = process.env.SAAS_TEST_DATABASE_URL;
const describeWithSaasDatabase = databaseUrl ? describe : describe.skip;

describeWithSaasDatabase('Owner registration (local PostgreSQL)', () => {
  let dataSource: DataSource;
  let auth: AuthService;
  let createdUserId: string | undefined;
  let createdCompanyId: string | undefined;

  beforeAll(async () => {
    if (!databaseUrl) throw new Error('SAAS_TEST_DATABASE_URL is required.');
    const target = new URL(databaseUrl);
    if (
      !['localhost', '127.0.0.1', '::1'].includes(target.hostname.toLowerCase()) ||
      target.pathname !== '/printflow_saas_dev'
    ) {
      throw new Error('Registration integration tests require printflow_saas_dev.');
    }

    dataSource = new DataSource({
      type: 'postgres',
      url: databaseUrl,
      entities: [
        User,
        Company,
        CompanyMembership,
        Role,
        Permission,
        RolePermission,
      ],
      synchronize: false,
    });
    await dataSource.initialize();
    const mailer = {
      isConfigured: false,
      sendResetLink: async () => undefined,
    } as PasswordResetMailerService;
    auth = new AuthService(
      dataSource.getRepository(User),
      new JwtService({ secret: 'integration-test-secret' }),
      mailer,
      dataSource,
    );
  });

  afterAll(async () => {
    if (dataSource?.isInitialized) {
      if (createdCompanyId) {
        await dataSource.getRepository(Company).delete(createdCompanyId);
      }
      if (createdUserId) {
        await dataSource.getRepository(User).delete(createdUserId);
      }
      await dataSource.destroy();
    }
  });

  it('creates a global identity, first company, and active OWNER membership in one transaction', async () => {
    const email = `registration-${randomUUID()}@example.test`;
    const companyName = `Registration-${randomUUID()}`;
    const result = await auth.register({
      firstName: 'Test',
      lastName: 'Owner',
      email,
      companyName,
      password: 'a-strong-password',
      passwordConfirmation: 'a-strong-password',
      termsAccepted: true,
    });

    const user = await dataSource.getRepository(User).findOneByOrFail({ email });
    createdUserId = user.id;
    const company = await dataSource
      .getRepository(Company)
      .findOneByOrFail({ name: companyName });
    createdCompanyId = company.id;
    const membership = await dataSource
      .getRepository(CompanyMembership)
      .findOneByOrFail({ userId: user.id, companyId: company.id });

    expect(result.message).toMatch(/Compte et entreprise créés/);
    expect(user.isActive).toBe(true);
    expect(user.isApproved).toBe(true);
    expect(user.requiresCompanyContext).toBe(true);
    expect(user.termsAcceptedAt).toBeInstanceOf(Date);
    expect(company.memberLimit).toBe(2);
    expect(membership.role).toBe(MembershipRole.OWNER);
    expect(membership.status).toBe(MembershipStatus.ACTIVE);
    expect(membership.roleId).toBeTruthy();
  });
});
