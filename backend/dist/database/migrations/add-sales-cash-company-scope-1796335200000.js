export class AddSalesCashCompanyScope1796335200000 {
    name = 'AddSalesCashCompanyScope1796335200000';
    async up(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "sales"
      DROP CONSTRAINT "sales_reference_unique"
    `);
        await queryRunner.query('DROP INDEX "sales_idempotency_key_unique"');
        await queryRunner.query(`
      ALTER TABLE "sales"
      ADD COLUMN "company_id" uuid,
      ADD COLUMN "employee_membership_id" uuid,
      ADD CONSTRAINT "sales_company_id_fkey"
        FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "sales_company_id_id_unique"
        UNIQUE ("company_id", "id"),
      ADD CONSTRAINT "sales_company_employee_fk"
        FOREIGN KEY ("company_id", "employee_membership_id", "employee_id")
        REFERENCES "company_memberships" ("company_id", "id", "user_id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "sales_company_employee_required_check"
        CHECK ("company_id" IS NULL OR "employee_membership_id" IS NOT NULL)
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "sales_company_reference_unique"
      ON "sales" ("company_id", "reference")
      WHERE "company_id" IS NOT NULL
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "sales_legacy_reference_unique"
      ON "sales" ("reference")
      WHERE "company_id" IS NULL
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "sales_company_idempotency_key_unique"
      ON "sales" ("company_id", "idempotency_key")
      WHERE "company_id" IS NOT NULL AND "idempotency_key" IS NOT NULL
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "sales_legacy_idempotency_key_unique"
      ON "sales" ("idempotency_key")
      WHERE "company_id" IS NULL AND "idempotency_key" IS NOT NULL
    `);
        await queryRunner.query(`
      CREATE INDEX "sales_company_created_idx"
      ON "sales" ("company_id", "created_at")
    `);
        await queryRunner.query(`
      ALTER TABLE "sale_items"
      ADD COLUMN "company_id" uuid,
      ADD CONSTRAINT "sale_items_company_sale_fk"
        FOREIGN KEY ("company_id", "sale_id")
        REFERENCES "sales" ("company_id", "id")
        ON DELETE CASCADE,
      ADD CONSTRAINT "sale_items_company_product_fk"
        FOREIGN KEY ("company_id", "product_id")
        REFERENCES "products" ("company_id", "id")
        ON DELETE RESTRICT
    `);
        await queryRunner.query(`
      CREATE INDEX "sale_items_company_sale_idx"
      ON "sale_items" ("company_id", "sale_id")
    `);
        await queryRunner.query(`
      CREATE FUNCTION "enforce_sale_item_company_scope"()
      RETURNS trigger LANGUAGE plpgsql AS $$
      DECLARE sale_company uuid; product_company uuid;
      BEGIN
        SELECT "company_id" INTO sale_company
        FROM "sales" WHERE "id" = NEW."sale_id";
        SELECT "company_id" INTO product_company
        FROM "products" WHERE "id" = NEW."product_id";
        IF sale_company IS DISTINCT FROM product_company
          OR NEW."company_id" IS DISTINCT FROM sale_company THEN
          RAISE EXCEPTION 'Sale item sale, product, and company must match'
            USING ERRCODE = '23514';
        END IF;
        RETURN NEW;
      END;
      $$
    `);
        await queryRunner.query(`
      CREATE TRIGGER "sale_items_company_scope_trigger"
      BEFORE INSERT OR UPDATE OF "company_id", "sale_id", "product_id"
      ON "sale_items"
      FOR EACH ROW EXECUTE FUNCTION "enforce_sale_item_company_scope"()
    `);
        await queryRunner.query(`
      ALTER TABLE "sale_refunds"
      DROP CONSTRAINT "sale_refunds_sale_unique",
      ADD COLUMN "company_id" uuid,
      ADD COLUMN "refunded_by_membership_id" uuid,
      ADD CONSTRAINT "sale_refunds_company_id_fkey"
        FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "sale_refunds_company_sale_fk"
        FOREIGN KEY ("company_id", "sale_id")
        REFERENCES "sales" ("company_id", "id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "sale_refunds_company_actor_fk"
        FOREIGN KEY ("company_id", "refunded_by_membership_id", "refunded_by_id")
        REFERENCES "company_memberships" ("company_id", "id", "user_id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "sale_refunds_company_actor_required_check"
        CHECK ("company_id" IS NULL OR "refunded_by_membership_id" IS NOT NULL)
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "sale_refunds_company_sale_unique"
      ON "sale_refunds" ("company_id", "sale_id")
      WHERE "company_id" IS NOT NULL
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "sale_refunds_legacy_sale_unique"
      ON "sale_refunds" ("sale_id")
      WHERE "company_id" IS NULL
    `);
        await queryRunner.query(`
      CREATE FUNCTION "enforce_sale_refund_company_scope"()
      RETURNS trigger LANGUAGE plpgsql AS $$
      DECLARE sale_company uuid;
      BEGIN
        SELECT "company_id" INTO sale_company
        FROM "sales" WHERE "id" = NEW."sale_id";
        IF NEW."company_id" IS DISTINCT FROM sale_company THEN
          RAISE EXCEPTION 'Sale refund and sale company must match'
            USING ERRCODE = '23514';
        END IF;
        RETURN NEW;
      END;
      $$
    `);
        await queryRunner.query(`
      CREATE TRIGGER "sale_refunds_company_scope_trigger"
      BEFORE INSERT OR UPDATE OF "company_id", "sale_id"
      ON "sale_refunds"
      FOR EACH ROW EXECUTE FUNCTION "enforce_sale_refund_company_scope"()
    `);
        await queryRunner.query('DROP INDEX "cash_sessions_one_open_unique"');
        await queryRunner.query(`
      ALTER TABLE "cash_sessions"
      ADD COLUMN "company_id" uuid,
      ADD COLUMN "opened_by_membership_id" uuid,
      ADD COLUMN "closed_by_membership_id" uuid,
      ADD CONSTRAINT "cash_sessions_company_id_fkey"
        FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "cash_sessions_company_id_id_unique"
        UNIQUE ("company_id", "id"),
      ADD CONSTRAINT "cash_sessions_company_opened_actor_fk"
        FOREIGN KEY ("company_id", "opened_by_membership_id", "opened_by_id")
        REFERENCES "company_memberships" ("company_id", "id", "user_id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "cash_sessions_company_closed_actor_fk"
        FOREIGN KEY ("company_id", "closed_by_membership_id", "closed_by_id")
        REFERENCES "company_memberships" ("company_id", "id", "user_id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "cash_sessions_company_opened_actor_required_check"
        CHECK ("company_id" IS NULL OR "opened_by_membership_id" IS NOT NULL),
      ADD CONSTRAINT "cash_sessions_company_closed_actor_required_check"
        CHECK ("company_id" IS NULL OR "closed_by_id" IS NULL OR "closed_by_membership_id" IS NOT NULL)
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "cash_sessions_one_open_per_company_unique"
      ON "cash_sessions" ("company_id")
      WHERE "closed_at" IS NULL AND "company_id" IS NOT NULL
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "cash_sessions_one_open_legacy_unique"
      ON "cash_sessions" ((true))
      WHERE "closed_at" IS NULL AND "company_id" IS NULL
    `);
        await queryRunner.query(`
      ALTER TABLE "cash_movements"
      ADD COLUMN "company_id" uuid,
      ADD COLUMN "created_by_membership_id" uuid,
      ADD COLUMN "source_sale_id" uuid,
      ADD CONSTRAINT "cash_movements_company_id_fkey"
        FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "cash_movements_company_session_fk"
        FOREIGN KEY ("company_id", "session_id")
        REFERENCES "cash_sessions" ("company_id", "id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "cash_movements_company_actor_fk"
        FOREIGN KEY ("company_id", "created_by_membership_id", "created_by_id")
        REFERENCES "company_memberships" ("company_id", "id", "user_id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "cash_movements_company_sale_fk"
        FOREIGN KEY ("company_id", "source_sale_id")
        REFERENCES "sales" ("company_id", "id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "cash_movements_source_sale_fk"
        FOREIGN KEY ("source_sale_id") REFERENCES "sales" ("id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "cash_movements_company_actor_required_check"
        CHECK ("company_id" IS NULL OR "created_by_membership_id" IS NOT NULL),
      ADD CONSTRAINT "cash_movements_company_sale_required_check"
        CHECK ("company_id" IS NULL OR "type" NOT IN ('SALE', 'REFUND') OR "source_sale_id" IS NOT NULL)
    `);
        await queryRunner.query(`
      CREATE INDEX "cash_movements_company_session_created_idx"
      ON "cash_movements" ("company_id", "session_id", "created_at")
    `);
        await queryRunner.query(`
      CREATE FUNCTION "enforce_cash_movement_company_scope"()
      RETURNS trigger LANGUAGE plpgsql AS $$
      DECLARE session_company uuid; sale_company uuid;
      BEGIN
        SELECT "company_id" INTO session_company
        FROM "cash_sessions" WHERE "id" = NEW."session_id";
        IF NEW."company_id" IS DISTINCT FROM session_company THEN
          RAISE EXCEPTION 'Cash movement and session company must match'
            USING ERRCODE = '23514';
        END IF;
        IF NEW."source_sale_id" IS NOT NULL THEN
          SELECT "company_id" INTO sale_company
          FROM "sales" WHERE "id" = NEW."source_sale_id";
          IF NEW."company_id" IS DISTINCT FROM sale_company THEN
            RAISE EXCEPTION 'Cash movement and sale company must match'
              USING ERRCODE = '23514';
          END IF;
        END IF;
        RETURN NEW;
      END;
      $$
    `);
        await queryRunner.query(`
      CREATE TRIGGER "cash_movements_company_scope_trigger"
      BEFORE INSERT OR UPDATE OF "company_id", "session_id", "source_sale_id"
      ON "cash_movements"
      FOR EACH ROW EXECUTE FUNCTION "enforce_cash_movement_company_scope"()
    `);
    }
    async down(queryRunner) {
        const [scopedRows] = await queryRunner.query(`
      SELECT
        (SELECT count(*) FROM "sales" WHERE "company_id" IS NOT NULL) +
        (SELECT count(*) FROM "sale_items" WHERE "company_id" IS NOT NULL) +
        (SELECT count(*) FROM "sale_refunds" WHERE "company_id" IS NOT NULL) +
        (SELECT count(*) FROM "cash_sessions" WHERE "company_id" IS NOT NULL) +
        (SELECT count(*) FROM "cash_movements" WHERE "company_id" IS NOT NULL)
        AS count
    `);
        if (Number(scopedRows.count) > 0) {
            throw new Error('Cannot roll back sales and cash company scope while tenant-scoped data exists.');
        }
        await queryRunner.query('DROP TRIGGER "cash_movements_company_scope_trigger" ON "cash_movements"');
        await queryRunner.query('DROP FUNCTION "enforce_cash_movement_company_scope"()');
        await queryRunner.query('DROP INDEX "cash_movements_company_session_created_idx"');
        await queryRunner.query(`
      ALTER TABLE "cash_movements"
      DROP CONSTRAINT "cash_movements_company_actor_required_check",
      DROP CONSTRAINT "cash_movements_company_sale_required_check",
      DROP CONSTRAINT "cash_movements_source_sale_fk",
      DROP CONSTRAINT "cash_movements_company_sale_fk",
      DROP CONSTRAINT "cash_movements_company_actor_fk",
      DROP CONSTRAINT "cash_movements_company_session_fk",
      DROP CONSTRAINT "cash_movements_company_id_fkey",
      DROP COLUMN "source_sale_id",
      DROP COLUMN "created_by_membership_id",
      DROP COLUMN "company_id"
    `);
        await queryRunner.query('DROP INDEX "cash_sessions_one_open_legacy_unique"');
        await queryRunner.query('DROP INDEX "cash_sessions_one_open_per_company_unique"');
        await queryRunner.query(`
      ALTER TABLE "cash_sessions"
      DROP CONSTRAINT "cash_sessions_company_closed_actor_required_check",
      DROP CONSTRAINT "cash_sessions_company_opened_actor_required_check",
      DROP CONSTRAINT "cash_sessions_company_closed_actor_fk",
      DROP CONSTRAINT "cash_sessions_company_opened_actor_fk",
      DROP CONSTRAINT "cash_sessions_company_id_id_unique",
      DROP CONSTRAINT "cash_sessions_company_id_fkey",
      DROP COLUMN "closed_by_membership_id",
      DROP COLUMN "opened_by_membership_id",
      DROP COLUMN "company_id"
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "cash_sessions_one_open_unique"
      ON "cash_sessions" ((true))
      WHERE "closed_at" IS NULL
    `);
        await queryRunner.query('DROP TRIGGER "sale_refunds_company_scope_trigger" ON "sale_refunds"');
        await queryRunner.query('DROP FUNCTION "enforce_sale_refund_company_scope"()');
        await queryRunner.query(`
      ALTER TABLE "sale_refunds"
      DROP CONSTRAINT "sale_refunds_company_actor_required_check",
      DROP CONSTRAINT "sale_refunds_company_actor_fk",
      DROP CONSTRAINT "sale_refunds_company_sale_fk",
      DROP CONSTRAINT "sale_refunds_company_id_fkey"
    `);
        await queryRunner.query('DROP INDEX "sale_refunds_company_sale_unique"');
        await queryRunner.query('DROP INDEX "sale_refunds_legacy_sale_unique"');
        await queryRunner.query(`
      ALTER TABLE "sale_refunds"
      DROP COLUMN "refunded_by_membership_id",
      DROP COLUMN "company_id",
      ADD CONSTRAINT "sale_refunds_sale_unique" UNIQUE ("sale_id")
    `);
        await queryRunner.query('DROP TRIGGER "sale_items_company_scope_trigger" ON "sale_items"');
        await queryRunner.query('DROP FUNCTION "enforce_sale_item_company_scope"()');
        await queryRunner.query('DROP INDEX "sale_items_company_sale_idx"');
        await queryRunner.query(`
      ALTER TABLE "sale_items"
      DROP CONSTRAINT "sale_items_company_product_fk",
      DROP CONSTRAINT "sale_items_company_sale_fk",
      DROP COLUMN "company_id"
    `);
        await queryRunner.query('DROP INDEX "sales_company_created_idx"');
        await queryRunner.query('DROP INDEX "sales_company_idempotency_key_unique"');
        await queryRunner.query('DROP INDEX "sales_legacy_idempotency_key_unique"');
        await queryRunner.query('DROP INDEX "sales_company_reference_unique"');
        await queryRunner.query('DROP INDEX "sales_legacy_reference_unique"');
        await queryRunner.query(`
      ALTER TABLE "sales"
      DROP CONSTRAINT "sales_company_employee_required_check",
      DROP CONSTRAINT "sales_company_employee_fk",
      DROP CONSTRAINT "sales_company_id_id_unique",
      DROP CONSTRAINT "sales_company_id_fkey",
      DROP COLUMN "employee_membership_id",
      DROP COLUMN "company_id",
      ADD CONSTRAINT "sales_reference_unique" UNIQUE ("reference")
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "sales_idempotency_key_unique"
      ON "sales" ("idempotency_key")
      WHERE "idempotency_key" IS NOT NULL
    `);
    }
}
//# sourceMappingURL=add-sales-cash-company-scope-1796335200000.js.map