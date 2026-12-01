import 'dotenv/config';
import { isEmail } from 'class-validator';
import * as bcrypt from 'bcryptjs';
import dataSource from './data-source.js';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../users/user-role.enum.js';
async function resetAdminPassword() {
    const email = process.env.ADMIN_RESET_EMAIL?.trim().toLowerCase();
    const newPassword = process.env.ADMIN_RESET_PASSWORD;
    if (!email || email.length > 254 || !isEmail(email)) {
        throw new Error('Set a valid ADMIN_RESET_EMAIL for the administrator account.');
    }
    if (!newPassword ||
        newPassword.length < 10 ||
        Buffer.byteLength(newPassword, 'utf8') > 72) {
        throw new Error('ADMIN_RESET_PASSWORD must contain 10 to 72 UTF-8 bytes.');
    }
    await dataSource.initialize();
    try {
        const repository = dataSource.getRepository(User);
        const user = await repository.findOneBy({ email, role: UserRole.ADMIN });
        if (!user) {
            throw new Error(`No administrator account exists for ${email}.`);
        }
        user.passwordHash = await bcrypt.hash(newPassword, 12);
        user.passwordResetTokenHash = null;
        user.passwordResetExpiresAt = null;
        user.authVersion = (user.authVersion ?? 0) + 1;
        await repository.save(user);
        console.info(`Administrator password reset for ${email}.`);
    }
    finally {
        await dataSource.destroy();
    }
}
void resetAdminPassword().catch((error) => {
    console.error('Could not reset administrator password:', error);
    process.exitCode = 1;
});
//# sourceMappingURL=reset-admin-password.js.map