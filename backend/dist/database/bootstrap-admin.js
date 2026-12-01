import 'dotenv/config';
import * as bcrypt from 'bcryptjs';
import { isEmail } from 'class-validator';
import dataSource from './data-source.js';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../users/user-role.enum.js';
async function bootstrapAdmin() {
    const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;
    const firstName = process.env.BOOTSTRAP_ADMIN_FIRST_NAME?.trim();
    const lastName = process.env.BOOTSTRAP_ADMIN_LAST_NAME?.trim();
    if (!email ||
        !password ||
        !firstName ||
        !lastName ||
        email.length > 254 ||
        !isEmail(email) ||
        firstName.length > 80 ||
        lastName.length > 80) {
        throw new Error('Set a valid BOOTSTRAP_ADMIN_EMAIL, BOOTSTRAP_ADMIN_PASSWORD, BOOTSTRAP_ADMIN_FIRST_NAME and BOOTSTRAP_ADMIN_LAST_NAME (maximum 80 characters per name).');
    }
    if (password.length < 10 || Buffer.byteLength(password, 'utf8') > 72) {
        throw new Error('The initial admin password must be 10–72 UTF-8 bytes.');
    }
    await dataSource.initialize();
    try {
        const repository = dataSource.getRepository(User);
        const existing = await repository.findOneBy({ email });
        if (existing) {
            throw new Error(`An account already exists for ${email}.`);
        }
        await repository.save(repository.create({
            email,
            firstName,
            lastName,
            passwordHash: await bcrypt.hash(password, 12),
            role: UserRole.ADMIN,
            isActive: true,
            isApproved: true,
        }));
        console.info(`Administrator account created for ${email}.`);
    }
    finally {
        await dataSource.destroy();
    }
}
void bootstrapAdmin().catch((error) => {
    console.error('Could not create the administrator account:', error);
    process.exitCode = 1;
});
//# sourceMappingURL=bootstrap-admin.js.map