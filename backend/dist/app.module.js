var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { PrintingModule } from './printing/printing.module.js';
import { ProductsModule } from './products/products.module.js';
import { ProcurementModule } from './procurement/procurement.module.js';
import { SalesModule } from './sales/sales.module.js';
import { SuppliersModule } from './suppliers/suppliers.module.js';
import { User } from './users/entities/user.entity.js';
import { HealthController } from './health/health.controller.js';
import { UsersAdminModule } from './users/users-admin.module.js';
import { CashModule } from './cash/cash.module.js';
import { ActivityLogModule } from './activity-log/activity-log.module.js';
import { ProductCategoriesModule } from './product-categories/product-categories.module.js';
import { StoreSettingsModule } from './store-settings/store-settings.module.js';
import { CompaniesModule } from './companies/companies.module.js';
import { RbacModule } from './rbac/rbac.module.js';
import { StockModule } from './stock/stock.module.js';
import { SearchModule } from './search/search.module.js';
let AppModule = class AppModule {
};
AppModule = __decorate([
    Module({
        imports: [
            ConfigModule.forRoot({
                isGlobal: true,
                validate: (environment) => {
                    const databaseUrl = environment.DATABASE_URL;
                    const jwtSecret = environment.JWT_SECRET;
                    const frontendOrigin = environment.FRONTEND_ORIGIN;
                    if (typeof databaseUrl !== 'string' || databaseUrl.length === 0) {
                        throw new Error('DATABASE_URL must be configured.');
                    }
                    if (typeof jwtSecret !== 'string' || jwtSecret.length < 32) {
                        throw new Error('JWT_SECRET must contain at least 32 characters.');
                    }
                    if (typeof frontendOrigin !== 'string' || frontendOrigin.length === 0) {
                        throw new Error('FRONTEND_ORIGIN must be configured.');
                    }
                    return environment;
                },
            }),
            ThrottlerModule.forRoot([{ ttl: 60_000, limit: 30 }]),
            TypeOrmModule.forRootAsync({
                inject: [ConfigService],
                useFactory: (config) => ({
                    type: 'postgres',
                    url: config.getOrThrow('DATABASE_URL'),
                    entities: [User],
                    autoLoadEntities: true,
                    migrations: ['dist/database/migrations/*.js'],
                    synchronize: false,
                    migrationsRun: false,
                }),
            }),
            JwtModule.registerAsync({
                global: true,
                inject: [ConfigService],
                useFactory: (config) => ({
                    secret: config.getOrThrow('JWT_SECRET'),
                    signOptions: { expiresIn: '8h' },
                }),
            }),
            AuthModule,
            CompaniesModule,
            RbacModule,
            UsersAdminModule,
            ProductsModule,
            StockModule,
            SearchModule,
            ProductCategoriesModule,
            StoreSettingsModule,
            SuppliersModule,
            SalesModule,
            PrintingModule,
            ProcurementModule,
            DashboardModule,
            CashModule,
            ActivityLogModule,
        ],
        controllers: [HealthController],
        providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
    })
], AppModule);
export { AppModule };
//# sourceMappingURL=app.module.js.map