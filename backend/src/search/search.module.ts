import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { CompaniesModule } from '../companies/companies.module.js';
import { GlobalSearchController } from './global-search.controller.js';
import { GlobalSearchService } from './global-search.service.js';

@Module({
  imports: [AuthModule, CompaniesModule],
  controllers: [GlobalSearchController],
  providers: [GlobalSearchService],
})
export class SearchModule {}
