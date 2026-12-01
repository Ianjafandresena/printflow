import 'dotenv/config';
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL must be configured.');
}
export default new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    entities: [User],
    migrations: ['dist/database/migrations/*.js'],
    synchronize: false,
});
//# sourceMappingURL=data-source.js.map