import 'dotenv/config';
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
const databaseUrl = process.env.MIGRATION_DATABASE_URL || process.env.DATABASE_URL;
if (!databaseUrl) {
    throw new Error('DATABASE_URL or MIGRATION_DATABASE_URL must be configured.');
}
export default new DataSource({
    type: 'postgres',
    url: databaseUrl,
    entities: [User],
    migrations: ['dist/database/migrations/*.js'],
    synchronize: false,
});
//# sourceMappingURL=data-source.js.map