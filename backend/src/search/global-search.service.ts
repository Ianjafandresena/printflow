import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { hasPermission } from '../rbac/legacy-permissions.js';
import { PermissionCode } from '../rbac/permission-codes.js';

export type GlobalSearchKind = 'product' | 'supplier' | 'member';

export interface GlobalSearchSuggestion {
  id: string;
  kind: GlobalSearchKind;
  label: string;
  detail: string;
  to: string;
}

interface SearchRow {
  id: string;
  label: string;
  detail?: string | null;
  secondary?: string | null;
}

@Injectable()
export class GlobalSearchService {
  constructor(private readonly dataSource: DataSource) {}

  async search(
    query: string | undefined,
    actor: AuthenticatedUser,
    company?: CompanyRequestContext,
  ): Promise<GlobalSearchSuggestion[]> {
    const term = query?.trim().slice(0, 80) ?? '';
    if (term.length < 2) return [];

    const pattern = `%${term}%`;
    const companyId = company?.companyId ?? null;
    const results: GlobalSearchSuggestion[] = [];

    if (hasPermission(actor.role, company, PermissionCode.productsRead)) {
      const rows = (await this.dataSource.query(
        `SELECT id, name AS label, sku AS detail, category AS secondary
         FROM "products"
         WHERE "company_id" IS NOT DISTINCT FROM $1
           AND "is_active" = true
           AND ("name" ILIKE $2 OR "sku" ILIKE $2 OR "category" ILIKE $2)
         ORDER BY "name" ASC
         LIMIT 5`,
        [companyId, pattern],
      )) as SearchRow[];
      results.push(
        ...rows.map((row) => ({
          id: row.id,
          kind: 'product' as const,
          label: row.label,
          detail: [
            row.detail ? `Réf. ${row.detail}` : '',
            row.secondary ?? '',
          ].filter(Boolean).join(' · '),
          to: `/produits?view=operations&search=${encodeURIComponent(row.detail || row.label)}`,
        })),
      );
    }

    if (hasPermission(actor.role, company, PermissionCode.suppliersRead)) {
      const rows = (await this.dataSource.query(
        `SELECT id, name AS label, email AS detail, phone AS secondary
         FROM "suppliers"
         WHERE "company_id" IS NOT DISTINCT FROM $1
           AND "is_active" = true
           AND ("name" ILIKE $2 OR "email" ILIKE $2 OR "phone" ILIKE $2)
         ORDER BY "name" ASC
         LIMIT 5`,
        [companyId, pattern],
      )) as SearchRow[];
      results.push(
        ...rows.map((row) => ({
          id: row.id,
          kind: 'supplier' as const,
          label: row.label,
          detail: [row.detail ?? '', row.secondary ?? ''].filter(Boolean).join(' · '),
          to: `/fournisseurs?search=${encodeURIComponent(row.label)}`,
        })),
      );
    }

    if (hasPermission(actor.role, company, PermissionCode.membersRead)) {
      const rows = (await this.dataSource.query(
        company
          ? `SELECT membership.id, user_account.first_name || ' ' || user_account.last_name AS label,
                    membership.role AS detail, user_account.email AS secondary
             FROM "company_memberships" membership
             INNER JOIN "users" user_account ON user_account.id = membership.user_id
             WHERE membership.company_id = $1
               AND membership.status = 'ACTIVE'
               AND user_account.is_active = true
               AND user_account.is_approved = true
               AND (user_account.first_name ILIKE $2 OR user_account.last_name ILIKE $2
                    OR user_account.email ILIKE $2
                    OR (user_account.first_name || ' ' || user_account.last_name) ILIKE $2)
             ORDER BY user_account.last_name ASC, user_account.first_name ASC
             LIMIT 5`
          : `SELECT id, first_name || ' ' || last_name AS label,
                    role AS detail, email AS secondary
             FROM "users"
             WHERE requires_company_context = false
               AND is_active = true
               AND is_approved = true
               AND (first_name ILIKE $1 OR last_name ILIKE $1 OR email ILIKE $1
                    OR (first_name || ' ' || last_name) ILIKE $1)
             ORDER BY last_name ASC, first_name ASC
             LIMIT 5`,
        company ? [companyId, pattern] : [pattern],
      )) as SearchRow[];
      results.push(
        ...rows.map((row) => ({
          id: row.id,
          kind: 'member' as const,
          label: row.label,
          detail: [row.detail ?? '', row.secondary ?? ''].filter(Boolean).join(' · '),
          to: `/employes?search=${encodeURIComponent(row.label)}`,
        })),
      );
    }

    return results;
  }
}
