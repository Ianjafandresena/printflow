import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CompanyOrLegacyAuthGuard } from '../companies/company-or-legacy-auth.guard.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { GlobalSearchService } from './global-search.service.js';

interface GlobalSearchRequest extends AuthenticatedRequest {
  company?: CompanyRequestContext;
}

@Controller('search')
@UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard)
export class GlobalSearchController {
  constructor(private readonly searchService: GlobalSearchService) {}

  @Get()
  search(
    @Query('q') query: string | undefined,
    @Req() request: GlobalSearchRequest,
  ) {
    return this.searchService.search(query, request.user, request.company);
  }
}
