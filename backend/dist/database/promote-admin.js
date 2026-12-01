import 'dotenv/config';
import { isEmail } from 'class-validator';
import dataSource from './data-source.js';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../users/user-role.enum.js';
async function promoteAdmin() {
    const email = process.env.PROMOTE_ADMIN_EMAIL?.trim().toLowerCase();
    if (!email || email.length > 254 || !isEmail(email)) {
        throw new Error('Set a valid PROMOTE_ADMIN_EMAIL for the existing account.');
    }
    await dataSource.initialize();
    try {
        const repository = dataSource.getRepository(User);
        const existing = await repository.findOneBy({ email });
        if (!existing) {
            throw new Error(`No account exists for ${email}.`);
        }
        if (!existing.isActive) {
            throw new Error('A disabled account cannot be promoted.');
        }
        existing.role = UserRole.ADMIN;
        await repository.save(existing);
        console.info(`Administrator access granted to ${email}.`);
    }
    finally {
        await dataSource.destroy();
    }
}
void promoteAdmin().catch((error) => {
    console.error('Could not grant administrator access:', error);
    process.exitCode = 1;
});
//# sourceMappingURL=promote-admin.js.map