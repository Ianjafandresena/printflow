import 'dotenv/config';
import { isEmail } from 'class-validator';
import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import { PlatformAdminAccount } from '../companies/entities/platform-admin-account.entity.js';
import { PlatformAdminStatus } from '../companies/company.enums.js';
import { Permission } from '../rbac/entities/permission.entity.js';
import { RolePermission } from '../rbac/entities/role-permission.entity.js';
import { Role } from '../rbac/entities/role.entity.js';
import { RoleScope } from '../rbac/role-scope.enum.js';
async function provisionPlatformAdmin() {
    const databaseUrl = process.env.DATABASE_URL;
    const email = process.env.PLATFORM_ADMIN_EMAIL?.trim().toLowerCase();
    const confirmation = process.env.PLATFORM_ADMIN_CONFIRM_EMAIL
        ?.trim()
        .toLowerCase();
    const database = databaseUrl ? new URL(databaseUrl) : undefined;
    if (!database ||
        !['localhost', '127.0.0.1', '::1'].includes(database.hostname.toLowerCase()) ||
        database.pathname !== '/printflow_saas_dev') {
        throw new Error('Refusing to run: DATABASE_URL must target the dedicated printflow_saas_dev database.');
    }
    if (!email ||
        !confirmation ||
        email !== confirmation ||
        email.length > 254 ||
        !isEmail(email)) {
        throw new Error('Set PLATFORM_ADMIN_EMAIL and confirm it with PLATFORM_ADMIN_CONFIRM_EMAIL.');
    }
    const dataSource = new DataSource({
        type: 'postgres',
        url: databaseUrl,
        entities: [User, PlatformAdminAccount, Role, RolePermission, Permission],
        synchronize: false,
    });
    await dataSource.initialize();
    try {
        const [{ database }] = await dataSource.query('SELECT current_database() AS database');
        if (database !== 'printflow_saas_dev') {
            throw new Error(`Refusing to grant platform access in database "${database}".`);
        }
        const user = await dataSource.getRepository(User).findOneBy({ email });
        if (!user) {
            throw new Error('Register this identity in PrintFlow first, then run the explicit platform provisioning command.');
        }
        if (!user.isActive || !user.isApproved) {
            throw new Error('An inactive identity cannot receive platform access.');
        }
        const role = await dataSource.getRepository(Role).findOneBy({
            code: 'SUPER_ADMIN',
            scope: RoleScope.PLATFORM,
        });
        if (!role) {
            throw new Error('Run the RBAC migration before provisioning platform access.');
        }
        const existing = await dataSource
            .getRepository(PlatformAdminAccount)
            .findOneBy({ userId: user.id });
        if (existing) {
            throw new Error('This identity already has a platform-admin account.');
        }
        await dataSource.getRepository(PlatformAdminAccount).save(dataSource.getRepository(PlatformAdminAccount).create({
            userId: user.id,
            roleId: role.id,
            roleScope: RoleScope.PLATFORM,
            status: PlatformAdminStatus.ACTIVE,
        }));
        console.info(`Platform-admin access explicitly granted to ${email}.`);
    }
    finally {
        await dataSource.destroy();
    }
}
void provisionPlatformAdmin().catch((error) => {
    console.error('Could not provision platform-admin access:', error);
    process.exitCode = 1;
});
//# sourceMappingURL=provision-platform-admin.js.map