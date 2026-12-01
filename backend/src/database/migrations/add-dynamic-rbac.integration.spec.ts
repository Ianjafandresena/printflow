import { randomUUID } from 'node:crypto';
import { Client } from 'pg';
import { DataSource } from 'typeorm';
import { AddDynamicRbac1796510000000 } from './add-dynamic-rbac-1796510000000.js';
import { AddCompanyCashReportPermission1796511000000 } from './add-company-cash-report-permission-1796511000000.js';
import { RoleScope } from '../../rbac/role-scope.enum.js';
import { PermissionCode } from '../../rbac/permission-codes.js';
import { MembershipRole } from '../../companies/company.enums.js';

const databaseUrl = process.env.SAAS_TEST_DATABASE_URL;
const describeWithSaasDatabase = databaseUrl ? describe : describe.skip;

describeWithSaasDatabase('Dynamic RBAC migration (isolated PostgreSQL schema)', () => {
  let client: Client;
  let dataSource: DataSource;
  let schema: string;

  beforeAll(async () => {
    if (!databaseUrl) throw new Error('SAAS_TEST_DATABASE_URL is required.');
    const target = new URL(databaseUrl);
    if (
      !['localhost', '127.0.0.1', '::1'].includes(target.hostname.toLowerCase()) ||
      target.pathname !== '/printflow_saas_dev'
    ) {
      throw new Error('RBAC migration tests require the dedicated local database.');
    }

    client = new Client({ connectionString: databaseUrl });
    await client.connect();
    const databaseResult = await client.query(
      'SELECT current_database() AS database',
    );
    const database = databaseResult.rows[0]?.database;
    if (database !== 'printflow_saas_dev') {
      throw new Error('RBAC migration tests require printflow_saas_dev.');
    }

    schema = `rbac_test_${randomUUID().replaceAll('-', '')}`;
    await client.query(`CREATE SCHEMA "${schema}"`);
    dataSource = new DataSource({
      type: 'postgres',
      url: databaseUrl,
      entities: [],
      synchronize: false,
      extra: { options: `-c search_path=${schema}` },
    });
    await dataSource.initialize();
    await dataSource.query(`
      CREATE TABLE companies (
        id uuid PRIMARY KEY
      );
      CREATE TABLE company_memberships (
        id uuid PRIMARY KEY,
        company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
        user_id uuid NOT NULL,
        role varchar(20) NOT NULL,
        status varchar(20) NOT NULL,
        UNIQUE (company_id, user_id)
      );
      CREATE TABLE platform_admin_accounts (
        id uuid PRIMARY KEY
      );
      INSERT INTO companies (id)
      VALUES ('00000000-0000-4000-8000-000000000001');
      INSERT INTO company_memberships (id, company_id, user_id, role, status)
      VALUES
        ('00000000-0000-4000-8000-000000000011',
         '00000000-0000-4000-8000-000000000001',
         '00000000-0000-4000-8000-000000000021', 'OWNER', 'ACTIVE'),
        ('00000000-0000-4000-8000-000000000012',
         '00000000-0000-4000-8000-000000000001',
         '00000000-0000-4000-8000-000000000022', 'UNMAPPED', 'ACTIVE');
      INSERT INTO platform_admin_accounts (id)
      VALUES ('00000000-0000-4000-8000-000000000031');
    `);
  }, 30_000);

  afterAll(async () => {
    if (dataSource?.isInitialized) await dataSource.destroy();
    if (client?.end) {
      if (schema) await client.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
      await client.end();
    }
  });

  it('is atomic on bad legacy data and supports up, scope enforcement, owner protection, and down', async () => {
    const migration = new AddDynamicRbac1796510000000();
    const failedRunner = dataSource.createQueryRunner();
    await failedRunner.connect();
    await failedRunner.startTransaction();
    await expect(migration.up(failedRunner)).rejects.toThrow(
      'memberships have an unknown role code',
    );
    await failedRunner.rollbackTransaction();
    await failedRunner.release();

    const [{ roleTable }] = await dataSource.query(`
      SELECT to_regclass('"${schema}".roles') AS "roleTable"
    `);
    expect(roleTable).toBeNull();

    await dataSource.query(`
      UPDATE company_memberships SET role = 'EMPLOYEE'
      WHERE role = 'UNMAPPED'
    `);
    const upRunner = dataSource.createQueryRunner();
    await upRunner.connect();
    await upRunner.startTransaction();
    await migration.up(upRunner);
    await upRunner.commitTransaction();
    await upRunner.release();

    const [roles, permissions, memberships, platformAccounts] =
      await Promise.all([
        dataSource.query('SELECT code, scope, is_primary_owner FROM roles ORDER BY code'),
        dataSource.query('SELECT code, scope FROM permissions'),
        dataSource.query(`
          SELECT membership.role, role.code AS "roleCode", role.scope
          FROM company_memberships AS membership
          INNER JOIN roles AS role ON role.id = membership.role_id
        `),
        dataSource.query(`
          SELECT role.code, role.scope
          FROM platform_admin_accounts AS account
          INNER JOIN roles AS role ON role.id = account.role_id
        `),
      ]);
    expect(roles).toHaveLength(7);
    expect(permissions.length).toBeGreaterThan(0);
    expect(memberships).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ role: 'OWNER', roleCode: 'OWNER', scope: RoleScope.COMPANY }),
        expect.objectContaining({ role: 'EMPLOYEE', roleCode: 'EMPLOYEE', scope: RoleScope.COMPANY }),
      ]),
    );
    expect(platformAccounts).toEqual([
      expect.objectContaining({ code: 'SUPER_ADMIN', scope: RoleScope.PLATFORM }),
    ]);

    const cashReportPermission = await dataSource.query(
      `SELECT id FROM permissions WHERE code = $1 AND scope = $2`,
      [PermissionCode.cashReportRead, RoleScope.COMPANY],
    );
    await dataSource.query(
      `DELETE FROM role_permissions
       WHERE permission_id = $1
         AND role_id IN (
           SELECT id FROM roles WHERE code IN ($2, $3)
         )`,
      [
        cashReportPermission[0].id,
        MembershipRole.OWNER,
        MembershipRole.COMPANY_ADMIN,
      ],
    );
    const reportPermissionMigration =
      new AddCompanyCashReportPermission1796511000000();
    const reportRunner = dataSource.createQueryRunner();
    await reportRunner.connect();
    await reportRunner.startTransaction();
    await reportPermissionMigration.up(reportRunner);
    await reportRunner.commitTransaction();
    await reportRunner.release();
    const companyRoleGrants = await dataSource.query(
      `SELECT role.code
       FROM role_permissions AS role_permission
       INNER JOIN roles AS role ON role.id = role_permission.role_id
       WHERE role_permission.permission_id = $1`,
      [cashReportPermission[0].id],
    );
    expect(companyRoleGrants).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: MembershipRole.OWNER }),
        expect.objectContaining({ code: MembershipRole.COMPANY_ADMIN }),
      ]),
    );

    const platformRole = await dataSource.query(
      `SELECT id FROM roles WHERE code = 'SUPER_ADMIN'`,
    );
    await expect(
      dataSource.query(
        `UPDATE company_memberships
         SET role_id = $1, role_scope = 'COMPANY'
         WHERE role = 'EMPLOYEE'`,
        [platformRole[0].id],
      ),
    ).rejects.toThrow();

    await expect(
      dataSource.query(
        `UPDATE roles SET is_primary_owner = true WHERE code = 'MANAGER'`,
      ),
    ).rejects.toThrow();

    const ownerRole = await dataSource.query(
      `SELECT id FROM roles WHERE code = 'OWNER'`,
    );
    const managerRole = await dataSource.query(
      `SELECT id FROM roles WHERE code = 'MANAGER'`,
    );
    const ownerRunner = dataSource.createQueryRunner();
    await ownerRunner.connect();
    await ownerRunner.startTransaction();
    await ownerRunner.query(
      `UPDATE company_memberships
       SET role = 'MANAGER', role_id = $1
       WHERE role = 'OWNER'`,
      [managerRole[0].id],
    );
    await expect(ownerRunner.commitTransaction()).rejects.toThrow(
      'Cannot remove or demote the last active company owner.',
    );
    if (ownerRunner.isTransactionActive) await ownerRunner.rollbackTransaction();
    await ownerRunner.release();

    const reportDownRunner = dataSource.createQueryRunner();
    await reportDownRunner.connect();
    await reportDownRunner.startTransaction();
    await reportPermissionMigration.down(reportDownRunner);
    await reportDownRunner.commitTransaction();
    await reportDownRunner.release();

    const downRunner = dataSource.createQueryRunner();
    await downRunner.connect();
    await downRunner.startTransaction();
    await migration.down(downRunner);
    await downRunner.commitTransaction();
    await downRunner.release();

    const [remainingMembership] = await dataSource.query(
      `SELECT role FROM company_memberships WHERE role = 'OWNER'`,
    );
    expect(remainingMembership.role).toBe('OWNER');
    const [{ roleIdColumn }] = await dataSource.query(`
      SELECT COUNT(*)::int AS "roleIdColumn"
      FROM information_schema.columns
      WHERE table_schema = '${schema}'
        AND table_name = 'company_memberships'
        AND column_name = 'role_id'
    `);
    expect(Number(roleIdColumn)).toBe(0);
    const [{ remainingRoles }] = await dataSource.query(`
      SELECT to_regclass('"${schema}".roles') AS "remainingRoles"
    `);
    expect(remainingRoles).toBeNull();
    expect(ownerRole[0].id).toBeTruthy();
  }, 30_000);
});
