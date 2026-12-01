import type { AuthenticatedRequest } from '../auth/auth.types.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { GlobalSearchService } from './global-search.service.js';
interface GlobalSearchRequest extends AuthenticatedRequest {
    company?: CompanyRequestContext;
}
export declare class GlobalSearchController {
    private readonly searchService;
    constructor(searchService: GlobalSearchService);
    search(query: string | undefined, request: GlobalSearchRequest): Promise<import("./global-search.service.js").GlobalSearchSuggestion[]>;
}
export {};
