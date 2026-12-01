var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { hasPermission } from '../rbac/legacy-permissions.js';
import { PermissionCode } from '../rbac/permission-codes.js';
let GlobalSearchService = class GlobalSearchService {
    dataSource;
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async search(query, actor, company) {
        const term = query?.trim().slice(0, 80) ?? '';
        if (term.length < 2)
            return [];
        const pattern = `%${term}%`;
        const companyId = company?.companyId ?? null;
        const results = [];
        if (hasPermission(actor.role, company, PermissionCode.productsRead)) {
            const rows = (await this.dataSource.query(`SELECT id, name AS label, sku AS detail, category AS secondary
         FROM "products"
         WHERE "company_id" IS NOT DISTINCT FROM $1
           AND "is_active" = true
           AND ("name" ILIKE $2 OR "sku" ILIKE $2 OR "category" ILIKE $2)
         ORDER BY "name" ASC
         LIMIT 5`, [companyId, pattern]));
            results.push(...rows.map((row) => ({
                id: row.id,
                kind: 'product',
                label: row.label,
                detail: [
                    row.detail ? `Réf. ${row.detail}` : '',
                    row.secondary ?? '',
                ].filter(Boolean).join(' · '),
                to: `/produits?view=operations&search=${encodeURIComponent(row.detail || row.label)}`,
            })));
        }
        if (hasPermission(actor.role, company, PermissionCode.suppliersRead)) {
            const rows = (await this.dataSource.query(`SELECT id, name AS label, email AS detail, phone AS secondary
         FROM "suppliers"
         WHERE "company_id" IS NOT DISTINCT FROM $1
           AND "is_active" = true
           AND ("name" ILIKE $2 OR "email" ILIKE $2 OR "phone" ILIKE $2)
         ORDER BY "name" ASC
         LIMIT 5`, [companyId, pattern]));
            results.push(...rows.map((row) => ({
                id: row.id,
                kind: 'supplier',
                label: row.label,
                detail: [row.detail ?? '', row.secondary ?? ''].filter(Boolean).join(' · '),
                to: `/fournisseurs?search=${encodeURIComponent(row.label)}`,
            })));
        }
        if (hasPermission(actor.role, company, PermissionCode.membersRead)) {
            const rows = (await this.dataSource.query(company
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
             LIMIT 5`, company ? [companyId, pattern] : [pattern]));
            results.push(...rows.map((row) => ({
                id: row.id,
                kind: 'member',
                label: row.label,
                detail: [row.detail ?? '', row.secondary ?? ''].filter(Boolean).join(' · '),
                to: `/employes?search=${encodeURIComponent(row.label)}`,
            })));
        }
        return results;
    }
};
GlobalSearchService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [DataSource])
], GlobalSearchService);
export { GlobalSearchService };
//# sourceMappingURL=global-search.service.js.map