import { DataSource } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
export type GlobalSearchKind = 'product' | 'supplier' | 'member';
export interface GlobalSearchSuggestion {
    id: string;
    kind: GlobalSearchKind;
    label: string;
    detail: string;
    to: string;
}
export declare class GlobalSearchService {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    search(query: string | undefined, actor: AuthenticatedUser, company?: CompanyRequestContext): Promise<GlobalSearchSuggestion[]>;
}
