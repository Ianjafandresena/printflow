export class AddCatalogCompanyScope1796246400000 {
    name = 'AddCatalogCompanyScope1796246400000';
    async up(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "company_memberships"
      ADD CONSTRAINT "company_memberships_company_id_id_unique"
        UNIQUE ("company_id", "id"),
      ADD CONSTRAINT "company_memberships_company_id_id_user_id_unique"
        UNIQUE ("company_id", "id", "user_id")
    `);
        await queryRunner.query(`
      ALTER TABLE "product_categories"
      ADD COLUMN "company_id" uuid,
      ADD CONSTRAINT "product_categories_company_id_fkey"
        FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
        ON DELETE CASCADE,
      ADD CONSTRAINT "product_categories_company_id_id_unique"
        UNIQUE ("company_id", "id"),
      ADD CONSTRAINT "product_categories_company_name_unique"
        UNIQUE ("company_id", "name")
    `);
        await queryRunner.query(`
      CREATE INDEX "product_categories_company_id_idx"
      ON "product_categories" ("company_id")
    `);
        await queryRunner.query(`
      ALTER TABLE "products"
      ADD COLUMN "company_id" uuid,
      ADD CONSTRAINT "products_company_id_fkey"
        FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
        ON DELETE CASCADE,
      ADD CONSTRAINT "products_company_id_id_unique"
        UNIQUE ("company_id", "id")
    `);
        await queryRunner.query(`
      ALTER TABLE "products"
      DROP CONSTRAINT "products_sku_unique",
      ADD CONSTRAINT "products_company_category_fk"
        FOREIGN KEY ("company_id", "category")
        REFERENCES "product_categories" ("company_id", "name")
        ON UPDATE CASCADE ON DELETE RESTRICT
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "products_company_sku_unique"
      ON "products" ("company_id", "sku")
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "products_legacy_sku_unique"
      ON "products" ("sku")
      WHERE "company_id" IS NULL
    `);
        await queryRunner.query(`
      CREATE INDEX "products_company_id_idx" ON "products" ("company_id")
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_movements"
      ADD COLUMN "company_id" uuid,
      ADD COLUMN "created_by_membership_id" uuid,
      ADD CONSTRAINT "stock_movements_company_id_fkey"
        FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
        ON DELETE CASCADE,
      ADD CONSTRAINT "stock_movements_company_product_fk"
        FOREIGN KEY ("company_id", "product_id")
        REFERENCES "products" ("company_id", "id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "stock_movements_company_actor_fk"
        FOREIGN KEY ("company_id", "created_by_membership_id", "created_by_id")
        REFERENCES "company_memberships" ("company_id", "id", "user_id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "stock_movements_company_actor_required_check"
        CHECK ("company_id" IS NULL OR "created_by_membership_id" IS NOT NULL)
    `);
        await queryRunner.query(`
      CREATE INDEX "stock_movements_company_created_idx"
      ON "stock_movements" ("company_id", "created_at")
    `);
    }
    async down(queryRunner) {
        const [scopedRows] = await queryRunner.query(`
      SELECT
        (SELECT count(*) FROM "products" WHERE "company_id" IS NOT NULL) +
        (SELECT count(*) FROM "product_categories" WHERE "company_id" IS NOT NULL) +
        (SELECT count(*) FROM "stock_movements" WHERE "company_id" IS NOT NULL)
        AS count
    `);
        if (Number(scopedRows.count) > 0) {
            throw new Error('Cannot roll back catalog company scope while tenant-scoped data exists.');
        }
        await queryRunner.query('DROP INDEX "stock_movements_company_created_idx"');
        await queryRunner.query(`
      ALTER TABLE "stock_movements"
      DROP CONSTRAINT "stock_movements_company_actor_required_check",
      DROP CONSTRAINT "stock_movements_company_actor_fk",
      DROP CONSTRAINT "stock_movements_company_product_fk",
      DROP CONSTRAINT "stock_movements_company_id_fkey",
      DROP COLUMN "created_by_membership_id",
      DROP COLUMN "company_id"
    `);
        await queryRunner.query('DROP INDEX "products_company_id_idx"');
        await queryRunner.query('DROP INDEX "products_legacy_sku_unique"');
        await queryRunner.query('DROP INDEX "products_company_sku_unique"');
        await queryRunner.query(`
      ALTER TABLE "products"
      DROP CONSTRAINT "products_company_category_fk",
      DROP CONSTRAINT "products_company_id_id_unique",
      DROP CONSTRAINT "products_company_id_fkey",
      DROP COLUMN "company_id",
      ADD CONSTRAINT "products_sku_unique" UNIQUE ("sku")
    `);
        await queryRunner.query('DROP INDEX "product_categories_company_id_idx"');
        await queryRunner.query(`
      ALTER TABLE "product_categories"
      DROP CONSTRAINT "product_categories_company_name_unique",
      DROP CONSTRAINT "product_categories_company_id_id_unique",
      DROP CONSTRAINT "product_categories_company_id_fkey",
      DROP COLUMN "company_id"
    `);
        await queryRunner.query(`
      ALTER TABLE "company_memberships"
      DROP CONSTRAINT "company_memberships_company_id_id_user_id_unique",
      DROP CONSTRAINT "company_memberships_company_id_id_unique"
    `);
    }
}
//# sourceMappingURL=add-catalog-company-scope-1796246400000.js.map