import { COMPANY_PERMISSIONS, ROLE_SEEDS } from '../../rbac/role-permission.matrix.js';
import { PermissionCode } from '../../rbac/permission-codes.js';
import { RoleScope } from '../../rbac/role-scope.enum.js';
export class AddStockManagement1796520000000 {
    name = 'AddStockManagement1796520000000';
    async up(queryRunner) {
        const stockPermissionCodes = new Set([
            PermissionCode.stockDashboardRead,
            PermissionCode.stockStateRead,
            PermissionCode.stockAlertsRead,
            PermissionCode.stockEntriesCreate,
            PermissionCode.stockExitsCreate,
            PermissionCode.stockTransfersManage,
            PermissionCode.stockInventoriesManage,
            PermissionCode.stockLocationsManage,
        ]);
        for (const [code, description] of COMPANY_PERMISSIONS) {
            if (!stockPermissionCodes.has(code))
                continue;
            await queryRunner.query(`INSERT INTO "permissions" ("code", "scope", "description")
         VALUES ($1, $2, $3) ON CONFLICT ("code") DO NOTHING`, [code, RoleScope.COMPANY, description]);
        }
        for (const role of ROLE_SEEDS.filter(({ scope }) => scope === RoleScope.COMPANY)) {
            for (const code of role.permissions.filter((permission) => stockPermissionCodes.has(permission))) {
                await queryRunner.query(`INSERT INTO "role_permissions" ("role_id", "permission_id", "scope")
           SELECT r."id", p."id", $1
           FROM "roles" r, "permissions" p
           WHERE r."code" = $2 AND p."code" = $3
           ON CONFLICT ("role_id", "permission_id") DO NOTHING`, [RoleScope.COMPANY, role.code, code]);
            }
        }
        await queryRunner.query(`
      ALTER TABLE "products"
      ADD COLUMN "is_stock_tracked" boolean NOT NULL DEFAULT true
    `);
        await queryRunner.query(`
      CREATE TABLE "stock_locations" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "company_id" uuid,
        "name" varchar(100) NOT NULL,
        "is_default" boolean NOT NULL DEFAULT false,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "stock_locations_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "stock_locations_company_id_fkey"
          FOREIGN KEY ("company_id") REFERENCES "companies" ("id") ON DELETE CASCADE,
        CONSTRAINT "stock_locations_company_id_id_unique"
          UNIQUE ("company_id", "id")
      )
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "stock_locations_company_name_unique"
      ON "stock_locations" ("company_id", lower("name"))
      WHERE "company_id" IS NOT NULL
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "stock_locations_legacy_name_unique"
      ON "stock_locations" (lower("name"))
      WHERE "company_id" IS NULL
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "stock_locations_company_default_unique"
      ON "stock_locations" ("company_id")
      WHERE "company_id" IS NOT NULL AND "is_default" = true
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "stock_locations_legacy_default_unique"
      ON "stock_locations" ("is_default")
      WHERE "company_id" IS NULL AND "is_default" = true
    `);
        await queryRunner.query(`
      INSERT INTO "stock_locations" ("company_id", "name", "is_default")
      SELECT "id", 'Dépôt principal', true FROM "companies"
    `);
        await queryRunner.query(`
      INSERT INTO "stock_locations" ("company_id", "name", "is_default")
      VALUES (NULL, 'Dépôt principal', true)
    `);
        await queryRunner.query(`
      CREATE TABLE "stock_operations" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "company_id" uuid,
        "reference" varchar(80) NOT NULL,
        "type" varchar(32) NOT NULL,
        "status" varchar(16) NOT NULL DEFAULT 'POSTED',
        "idempotency_key" uuid,
        "source_type" varchar(40),
        "source_id" uuid,
        "source_reference" varchar(80),
        "source_location_id" uuid,
        "destination_location_id" uuid,
        "destination" varchar(160),
        "reason" text,
        "comment" text,
        "created_by_id" uuid NOT NULL,
        "created_by_membership_id" uuid,
        "reversed_from_id" uuid,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "stock_operations_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "stock_operations_company_id_fkey"
          FOREIGN KEY ("company_id") REFERENCES "companies" ("id") ON DELETE CASCADE,
        CONSTRAINT "stock_operations_company_id_id_unique"
          UNIQUE ("company_id", "id"),
        CONSTRAINT "stock_operations_actor_fk"
          FOREIGN KEY ("created_by_id") REFERENCES "users" ("id") ON DELETE RESTRICT,
        CONSTRAINT "stock_operations_company_actor_fk"
          FOREIGN KEY ("company_id", "created_by_membership_id", "created_by_id")
          REFERENCES "company_memberships" ("company_id", "id", "user_id")
          ON DELETE RESTRICT,
        CONSTRAINT "stock_operations_company_actor_required_check"
          CHECK ("company_id" IS NULL OR "created_by_membership_id" IS NOT NULL),
        CONSTRAINT "stock_operations_type_check"
          CHECK ("type" IN (
            'SALE', 'REFUND', 'RECEIPT', 'ADJUSTMENT', 'MANUAL_ENTRY',
            'INTERNAL_CONSUMPTION', 'PRODUCTION_CONSUMPTION', 'LOSS', 'EXPIRY',
            'SUPPLIER_RETURN', 'CUSTOMER_RETURN', 'OTHER', 'TRANSFER',
            'INVENTORY_ADJUSTMENT', 'OPENING_BALANCE'
          )),
        CONSTRAINT "stock_operations_status_check"
          CHECK ("status" IN ('POSTED', 'REVERSED')),
        CONSTRAINT "stock_operations_source_location_fk"
          FOREIGN KEY ("company_id", "source_location_id")
          REFERENCES "stock_locations" ("company_id", "id") ON DELETE RESTRICT,
        CONSTRAINT "stock_operations_source_location_id_fkey"
          FOREIGN KEY ("source_location_id") REFERENCES "stock_locations" ("id")
          ON DELETE RESTRICT,
        CONSTRAINT "stock_operations_destination_location_fk"
          FOREIGN KEY ("company_id", "destination_location_id")
          REFERENCES "stock_locations" ("company_id", "id") ON DELETE RESTRICT,
        CONSTRAINT "stock_operations_destination_location_id_fkey"
          FOREIGN KEY ("destination_location_id") REFERENCES "stock_locations" ("id")
          ON DELETE RESTRICT,
        CONSTRAINT "stock_operations_reversal_fk"
          FOREIGN KEY ("company_id", "reversed_from_id")
          REFERENCES "stock_operations" ("company_id", "id") ON DELETE RESTRICT,
        CONSTRAINT "stock_operations_reversal_id_fkey"
          FOREIGN KEY ("reversed_from_id") REFERENCES "stock_operations" ("id")
          ON DELETE RESTRICT
      )
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "stock_operations_company_reference_unique"
      ON "stock_operations" ("company_id", "reference")
      WHERE "company_id" IS NOT NULL
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "stock_operations_legacy_reference_unique"
      ON "stock_operations" ("reference")
      WHERE "company_id" IS NULL
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "stock_operations_company_idempotency_unique"
      ON "stock_operations" ("company_id", "idempotency_key")
      WHERE "company_id" IS NOT NULL AND "idempotency_key" IS NOT NULL
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "stock_operations_legacy_idempotency_unique"
      ON "stock_operations" ("idempotency_key")
      WHERE "company_id" IS NULL AND "idempotency_key" IS NOT NULL
    `);
        await queryRunner.query(`
      CREATE INDEX "stock_operations_company_created_idx"
      ON "stock_operations" ("company_id", "created_at")
    `);
        await queryRunner.query(`
      CREATE INDEX "stock_operations_source_idx"
      ON "stock_operations" ("company_id", "source_type", "source_id")
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "stock_operations_company_source_unique"
      ON "stock_operations" ("company_id", "source_type", "source_id")
      WHERE "company_id" IS NOT NULL AND "source_id" IS NOT NULL
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "stock_operations_legacy_source_unique"
      ON "stock_operations" ("source_type", "source_id")
      WHERE "company_id" IS NULL AND "source_id" IS NOT NULL
    `);
        await queryRunner.query(`
      CREATE TABLE "stock_balances" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "company_id" uuid,
        "location_id" uuid NOT NULL,
        "product_id" uuid NOT NULL,
        "quantity" numeric(14,3) NOT NULL DEFAULT 0 CHECK ("quantity" >= 0),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "stock_balances_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "stock_balances_company_id_fkey"
          FOREIGN KEY ("company_id") REFERENCES "companies" ("id") ON DELETE CASCADE,
        CONSTRAINT "stock_balances_location_fk"
          FOREIGN KEY ("company_id", "location_id")
          REFERENCES "stock_locations" ("company_id", "id") ON DELETE RESTRICT,
        CONSTRAINT "stock_balances_location_id_fkey"
          FOREIGN KEY ("location_id") REFERENCES "stock_locations" ("id")
          ON DELETE RESTRICT,
        CONSTRAINT "stock_balances_product_fk"
          FOREIGN KEY ("company_id", "product_id")
          REFERENCES "products" ("company_id", "id") ON DELETE RESTRICT,
        CONSTRAINT "stock_balances_product_id_fkey"
          FOREIGN KEY ("product_id") REFERENCES "products" ("id") ON DELETE RESTRICT
      )
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "stock_balances_company_location_product_unique"
      ON "stock_balances" ("company_id", "location_id", "product_id")
      WHERE "company_id" IS NOT NULL
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "stock_balances_legacy_location_product_unique"
      ON "stock_balances" ("location_id", "product_id")
      WHERE "company_id" IS NULL
    `);
        await queryRunner.query(`
      CREATE INDEX "stock_balances_company_product_idx"
      ON "stock_balances" ("company_id", "product_id")
    `);
        await queryRunner.query(`
      INSERT INTO "stock_balances" ("company_id", "location_id", "product_id", "quantity")
      SELECT p."company_id", l."id", p."id", p."stock_quantity"
      FROM "products" p
      JOIN "stock_locations" l
        ON l."company_id" IS NOT DISTINCT FROM p."company_id"
        AND l."is_default" = true
    `);
        await queryRunner.query(`
      CREATE TABLE "stock_value_snapshots" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "company_id" uuid,
        "operation_id" uuid,
        "location_id" uuid,
        "stock_value" numeric(18,2),
        "unknown_cost_count" integer NOT NULL DEFAULT 0,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "stock_value_snapshots_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "stock_value_snapshots_company_id_fkey"
          FOREIGN KEY ("company_id") REFERENCES "companies" ("id") ON DELETE CASCADE,
        CONSTRAINT "stock_value_snapshots_operation_id_fkey"
          FOREIGN KEY ("operation_id") REFERENCES "stock_operations" ("id")
          ON DELETE RESTRICT,
        CONSTRAINT "stock_value_snapshots_location_id_fkey"
          FOREIGN KEY ("location_id") REFERENCES "stock_locations" ("id")
          ON DELETE RESTRICT,
        CONSTRAINT "stock_value_snapshots_unknown_count_check"
          CHECK ("unknown_cost_count" >= 0)
      )
    `);
        await queryRunner.query(`
      CREATE INDEX "stock_value_snapshots_company_created_idx"
      ON "stock_value_snapshots" ("company_id", "created_at")
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_movements"
      DROP CONSTRAINT IF EXISTS "stock_movements_type_check",
      ADD COLUMN "operation_id" uuid,
      ADD COLUMN "location_id" uuid,
      ADD CONSTRAINT "stock_movements_type_check_v2"
        CHECK ("type" IN (
          'SALE', 'REFUND', 'RECEIPT', 'ADJUSTMENT', 'MANUAL_ENTRY',
          'INTERNAL_CONSUMPTION', 'PRODUCTION_CONSUMPTION', 'LOSS', 'EXPIRY',
          'SUPPLIER_RETURN', 'CUSTOMER_RETURN', 'TRANSFER_IN', 'TRANSFER_OUT',
          'INVENTORY_ADJUSTMENT', 'OPENING_BALANCE', 'REVERSAL'
        )),
      ADD CONSTRAINT "stock_movements_operation_id_fkey"
        FOREIGN KEY ("operation_id") REFERENCES "stock_operations" ("id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "stock_movements_company_operation_fk"
        FOREIGN KEY ("company_id", "operation_id")
        REFERENCES "stock_operations" ("company_id", "id") ON DELETE RESTRICT,
      ADD CONSTRAINT "stock_movements_location_id_fkey"
        FOREIGN KEY ("location_id") REFERENCES "stock_locations" ("id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "stock_movements_company_location_fk"
        FOREIGN KEY ("company_id", "location_id")
        REFERENCES "stock_locations" ("company_id", "id") ON DELETE RESTRICT
    `);
        await queryRunner.query(`
      CREATE INDEX "stock_movements_company_location_created_idx"
      ON "stock_movements" ("company_id", "location_id", "created_at")
    `);
        await queryRunner.query(`
      CREATE INDEX "stock_movements_operation_idx"
      ON "stock_movements" ("operation_id", "created_at")
    `);
        await queryRunner.query(`
      CREATE TABLE "stock_counts" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "company_id" uuid,
        "reference" varchar(80) NOT NULL,
        "location_id" uuid NOT NULL,
        "status" varchar(16) NOT NULL DEFAULT 'DRAFT',
        "comment" text,
        "created_by_id" uuid NOT NULL,
        "created_by_membership_id" uuid,
        "validated_by_id" uuid,
        "validated_by_membership_id" uuid,
        "validated_at" TIMESTAMPTZ,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "stock_counts_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "stock_counts_company_id_fkey"
          FOREIGN KEY ("company_id") REFERENCES "companies" ("id") ON DELETE CASCADE,
        CONSTRAINT "stock_counts_company_id_id_unique"
          UNIQUE ("company_id", "id"),
        CONSTRAINT "stock_counts_actor_fk"
          FOREIGN KEY ("created_by_id") REFERENCES "users" ("id") ON DELETE RESTRICT,
        CONSTRAINT "stock_counts_validator_fk"
          FOREIGN KEY ("validated_by_id") REFERENCES "users" ("id") ON DELETE RESTRICT,
        CONSTRAINT "stock_counts_company_actor_fk"
          FOREIGN KEY ("company_id", "created_by_membership_id", "created_by_id")
          REFERENCES "company_memberships" ("company_id", "id", "user_id")
          ON DELETE RESTRICT,
        CONSTRAINT "stock_counts_company_validator_fk"
          FOREIGN KEY ("company_id", "validated_by_membership_id", "validated_by_id")
          REFERENCES "company_memberships" ("company_id", "id", "user_id")
          ON DELETE RESTRICT,
        CONSTRAINT "stock_counts_company_actor_required_check"
          CHECK ("company_id" IS NULL OR "created_by_membership_id" IS NOT NULL),
        CONSTRAINT "stock_counts_status_check"
          CHECK ("status" IN ('DRAFT', 'VALIDATED', 'CANCELLED')),
        CONSTRAINT "stock_counts_location_fk"
          FOREIGN KEY ("company_id", "location_id")
          REFERENCES "stock_locations" ("company_id", "id") ON DELETE RESTRICT
      )
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "stock_counts_company_reference_unique"
      ON "stock_counts" ("company_id", "reference")
      WHERE "company_id" IS NOT NULL
    `);
        await queryRunner.query(`
      CREATE INDEX "stock_counts_company_location_created_idx"
      ON "stock_counts" ("company_id", "location_id", "created_at")
    `);
        await queryRunner.query(`
      CREATE TABLE "stock_count_items" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "company_id" uuid,
        "count_id" uuid NOT NULL,
        "product_id" uuid NOT NULL,
        "expected_quantity" numeric(14,3) NOT NULL,
        "counted_quantity" numeric(14,3),
        "quantity_change" numeric(14,3),
        CONSTRAINT "stock_count_items_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "stock_count_items_count_fk"
          FOREIGN KEY ("company_id", "count_id")
          REFERENCES "stock_counts" ("company_id", "id") ON DELETE CASCADE,
        CONSTRAINT "stock_count_items_count_id_fkey"
          FOREIGN KEY ("count_id") REFERENCES "stock_counts" ("id") ON DELETE CASCADE,
        CONSTRAINT "stock_count_items_product_fk"
          FOREIGN KEY ("company_id", "product_id")
          REFERENCES "products" ("company_id", "id") ON DELETE RESTRICT,
        CONSTRAINT "stock_count_items_product_id_fkey"
          FOREIGN KEY ("product_id") REFERENCES "products" ("id") ON DELETE RESTRICT,
        CONSTRAINT "stock_count_items_count_product_unique"
          UNIQUE ("count_id", "product_id"),
        CONSTRAINT "stock_count_items_quantities_check"
          CHECK (
            "expected_quantity" >= 0
            AND ("counted_quantity" IS NULL OR "counted_quantity" >= 0)
          )
      )
    `);
        await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM "products" p
          WHERE p."stock_quantity" > 0 AND p."company_id" IS NOT NULL
            AND NOT EXISTS (
              SELECT 1 FROM "company_memberships" m
              WHERE m."company_id" = p."company_id"
            )
        ) THEN
          RAISE EXCEPTION 'Cannot seed stock opening balances: a company has products but no membership actor.';
        END IF;
        IF EXISTS (
          SELECT 1 FROM "products" p
          WHERE p."stock_quantity" > 0 AND p."company_id" IS NULL
        ) AND NOT EXISTS (SELECT 1 FROM "users") THEN
          RAISE EXCEPTION 'Cannot seed legacy stock opening balances without a user actor.';
        END IF;
      END
      $$
    `);
        await queryRunner.query(`
      INSERT INTO "stock_operations" (
        "company_id", "reference", "type", "status", "source_type",
        "reason", "created_by_id", "created_by_membership_id"
      )
      SELECT
        p."company_id",
        'OPEN-' || p."id"::text,
        'OPENING_BALANCE',
        'POSTED',
        'MIGRATION',
        'Solde initial au déploiement du module de gestion de stock',
        COALESCE(m."user_id", legacy_user."id"),
        m."id"
      FROM "products" p
      LEFT JOIN LATERAL (
        SELECT cm."id", cm."user_id"
        FROM "company_memberships" cm
        WHERE cm."company_id" = p."company_id"
        ORDER BY (cm."status" = 'ACTIVE') DESC, cm."created_at", cm."id"
        LIMIT 1
      ) m ON p."company_id" IS NOT NULL
      LEFT JOIN LATERAL (
        SELECT u."id" FROM "users" u
        ORDER BY u."created_at", u."id" LIMIT 1
      ) legacy_user ON p."company_id" IS NULL
      WHERE p."stock_quantity" > 0
    `);
        await queryRunner.query(`
      INSERT INTO "stock_movements" (
        "company_id", "product_id", "type", "quantity_change",
        "stock_before", "stock_after", "unit_cost", "reference", "reason",
        "created_by_id", "created_by_membership_id", "operation_id", "location_id",
        "created_at"
      )
      SELECT
        p."company_id", p."id", 'OPENING_BALANCE', p."stock_quantity",
        0, p."stock_quantity", p."average_cost", op."reference",
        'Solde initial au déploiement du module de gestion de stock',
        op."created_by_id", op."created_by_membership_id", op."id", l."id",
        now()
      FROM "products" p
      JOIN "stock_operations" op
        ON op."company_id" IS NOT DISTINCT FROM p."company_id"
        AND op."reference" = 'OPEN-' || p."id"::text
      JOIN "stock_locations" l
        ON l."company_id" IS NOT DISTINCT FROM p."company_id"
        AND l."is_default" = true
      WHERE p."stock_quantity" > 0
    `);
        await queryRunner.query(`
      INSERT INTO "stock_value_snapshots" (
        "company_id", "location_id", "stock_value", "unknown_cost_count", "created_at"
      )
      SELECT
        l."company_id",
        l."id",
        CASE WHEN count(*) FILTER (
          WHERE b."quantity" > 0 AND p."average_cost" IS NULL
        ) > 0 THEN NULL ELSE COALESCE(sum(b."quantity" * p."average_cost"), 0) END,
        count(*) FILTER (WHERE b."quantity" > 0 AND p."average_cost" IS NULL),
        now()
      FROM "stock_locations" l
      LEFT JOIN "stock_balances" b
        ON b."location_id" = l."id"
        AND b."company_id" IS NOT DISTINCT FROM l."company_id"
      LEFT JOIN "products" p ON p."id" = b."product_id"
      GROUP BY l."company_id", l."id"
    `);
        await queryRunner.query(`
      INSERT INTO "stock_value_snapshots" (
        "company_id", "location_id", "stock_value", "unknown_cost_count", "created_at"
      )
      SELECT
        l."company_id",
        NULL,
        CASE WHEN count(*) FILTER (
          WHERE b."quantity" > 0 AND p."average_cost" IS NULL
        ) > 0 THEN NULL ELSE COALESCE(sum(b."quantity" * p."average_cost"), 0) END,
        count(*) FILTER (WHERE b."quantity" > 0 AND p."average_cost" IS NULL),
        now()
      FROM "stock_locations" l
      LEFT JOIN "stock_balances" b
        ON b."location_id" = l."id"
        AND b."company_id" IS NOT DISTINCT FROM l."company_id"
      LEFT JOIN "products" p ON p."id" = b."product_id"
      GROUP BY l."company_id"
    `);
    }
    async down(queryRunner) {
        const [result] = await queryRunner.query(`
      SELECT
        (SELECT count(*) FROM "stock_counts") AS count_rows,
        (SELECT count(*) FROM "stock_operations"
          WHERE "source_type" IS DISTINCT FROM 'MIGRATION') AS operation_rows,
        (SELECT count(*) FROM "stock_locations"
            WHERE "name" <> 'Dépôt principal') AS extra_locations
    `);
        if (Number(result.count_rows) > 0 ||
            Number(result.operation_rows) > 0 ||
            Number(result.extra_locations) > 0) {
            throw new Error('Cannot roll back stock management after stock operations or inventories have been recorded.');
        }
        await queryRunner.query(`
      DELETE FROM "stock_movements"
      WHERE "operation_id" IN (
        SELECT "id" FROM "stock_operations" WHERE "source_type" = 'MIGRATION'
      )
    `);
        await queryRunner.query(`
      DROP TABLE "stock_count_items",
      DROP TABLE "stock_counts"
    `);
        await queryRunner.query(`
      DROP INDEX "stock_value_snapshots_company_created_idx",
      DROP TABLE "stock_value_snapshots"
    `);
        await queryRunner.query(`
      DROP INDEX "stock_movements_operation_idx",
      DROP INDEX "stock_movements_company_location_created_idx"
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_movements"
      DROP CONSTRAINT "stock_movements_company_location_fk",
      DROP CONSTRAINT "stock_movements_location_id_fkey",
      DROP CONSTRAINT "stock_movements_company_operation_fk",
      DROP CONSTRAINT "stock_movements_operation_id_fkey",
      DROP CONSTRAINT "stock_movements_type_check_v2",
      DROP COLUMN "location_id",
      DROP COLUMN "operation_id",
      ADD CONSTRAINT "stock_movements_type_check"
        CHECK ("type" IN ('SALE', 'REFUND', 'RECEIPT', 'ADJUSTMENT'))
    `);
        await queryRunner.query(`
      DROP TABLE "stock_balances"
    `);
        await queryRunner.query(`
      DELETE FROM "stock_operations" WHERE "source_type" = 'MIGRATION'
    `);
        await queryRunner.query(`
      DROP TABLE "stock_operations"
    `);
        await queryRunner.query(`
      DROP TABLE "stock_locations"
    `);
        await queryRunner.query(`
      ALTER TABLE "products" DROP COLUMN "is_stock_tracked"
    `);
        const codes = [
            PermissionCode.stockDashboardRead,
            PermissionCode.stockStateRead,
            PermissionCode.stockAlertsRead,
            PermissionCode.stockEntriesCreate,
            PermissionCode.stockExitsCreate,
            PermissionCode.stockTransfersManage,
            PermissionCode.stockInventoriesManage,
            PermissionCode.stockLocationsManage,
        ];
        await queryRunner.query(`DELETE FROM "role_permissions"
       WHERE "permission_id" IN (
         SELECT "id" FROM "permissions" WHERE "code" = ANY($1::varchar[])
       )`, [codes]);
        await queryRunner.query(`DELETE FROM "permissions" WHERE "code" = ANY($1::varchar[])`, [codes]);
    }
}
//# sourceMappingURL=add-stock-management-1796520000000.js.map