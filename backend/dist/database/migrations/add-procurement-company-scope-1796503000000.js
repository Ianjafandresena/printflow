export class AddProcurementCompanyScope1796503000000 {
    name = 'AddProcurementCompanyScope1796503000000';
    async up(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "suppliers"
      ADD COLUMN "company_id" uuid,
      ADD CONSTRAINT "suppliers_company_id_fkey"
        FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
        ON DELETE CASCADE,
      ADD CONSTRAINT "suppliers_company_id_id_unique"
        UNIQUE ("company_id", "id")
    `);
        await queryRunner.query(`
      CREATE INDEX "suppliers_company_id_idx" ON "suppliers" ("company_id")
    `);
        await queryRunner.query(`
      ALTER TABLE "supplier_catalog_items"
      ADD COLUMN "company_id" uuid,
      ADD CONSTRAINT "supplier_catalog_items_company_id_fkey"
        FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
        ON DELETE CASCADE,
      ADD CONSTRAINT "supplier_catalog_items_company_supplier_fk"
        FOREIGN KEY ("company_id", "supplier_id")
        REFERENCES "suppliers" ("company_id", "id") ON DELETE CASCADE,
      ADD CONSTRAINT "supplier_catalog_items_company_product_fk"
        FOREIGN KEY ("company_id", "product_id")
        REFERENCES "products" ("company_id", "id") ON DELETE RESTRICT,
      ADD CONSTRAINT "supplier_catalog_items_company_id_product_id_unique"
        UNIQUE ("company_id", "id", "product_id")
    `);
        await queryRunner.query(`
      CREATE INDEX "supplier_catalog_items_company_supplier_idx"
      ON "supplier_catalog_items" ("company_id", "supplier_id")
    `);
        await queryRunner.query(`
      ALTER TABLE "purchase_orders"
      DROP CONSTRAINT "purchase_orders_reference_unique",
      ADD COLUMN "company_id" uuid,
      ADD COLUMN "created_by_membership_id" uuid,
      ADD CONSTRAINT "purchase_orders_company_id_fkey"
        FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "purchase_orders_company_id_id_unique"
        UNIQUE ("company_id", "id"),
      ADD CONSTRAINT "purchase_orders_company_id_id_supplier_unique"
        UNIQUE ("company_id", "id", "supplier_id"),
      ADD CONSTRAINT "purchase_orders_company_supplier_fk"
        FOREIGN KEY ("company_id", "supplier_id")
        REFERENCES "suppliers" ("company_id", "id") ON DELETE RESTRICT,
      ADD CONSTRAINT "purchase_orders_company_actor_fk"
        FOREIGN KEY ("company_id", "created_by_membership_id", "created_by_id")
        REFERENCES "company_memberships" ("company_id", "id", "user_id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "purchase_orders_company_actor_required_check"
        CHECK ("company_id" IS NULL OR "created_by_membership_id" IS NOT NULL)
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "purchase_orders_company_reference_unique"
      ON "purchase_orders" ("company_id", "reference")
      WHERE "company_id" IS NOT NULL
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "purchase_orders_legacy_reference_unique"
      ON "purchase_orders" ("reference")
      WHERE "company_id" IS NULL
    `);
        await queryRunner.query(`
      CREATE INDEX "purchase_orders_company_created_idx"
      ON "purchase_orders" ("company_id", "created_at")
    `);
        await queryRunner.query(`
      ALTER TABLE "purchase_order_items"
      ADD COLUMN "company_id" uuid,
      ADD CONSTRAINT "purchase_order_items_company_id_fkey"
        FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "purchase_order_items_company_order_fk"
        FOREIGN KEY ("company_id", "purchase_order_id")
        REFERENCES "purchase_orders" ("company_id", "id") ON DELETE CASCADE,
      ADD CONSTRAINT "purchase_order_items_company_catalog_product_fk"
        FOREIGN KEY ("company_id", "catalog_item_id", "product_id")
        REFERENCES "supplier_catalog_items" ("company_id", "id", "product_id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "purchase_order_items_company_product_fk"
        FOREIGN KEY ("company_id", "product_id")
        REFERENCES "products" ("company_id", "id") ON DELETE RESTRICT,
      ADD CONSTRAINT "purchase_order_items_company_id_product_unique"
        UNIQUE ("company_id", "id", "product_id"),
      ADD CONSTRAINT "purchase_order_items_company_order_id_product_unique"
        UNIQUE ("company_id", "purchase_order_id", "id", "product_id")
    `);
        await queryRunner.query(`
      ALTER TABLE "purchase_receipts"
      DROP CONSTRAINT "purchase_receipts_reference_unique",
      ADD COLUMN "company_id" uuid,
      ADD COLUMN "received_by_membership_id" uuid,
      ADD CONSTRAINT "purchase_receipts_company_id_fkey"
        FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "purchase_receipts_company_order_fk"
        FOREIGN KEY ("company_id", "purchase_order_id")
        REFERENCES "purchase_orders" ("company_id", "id") ON DELETE RESTRICT,
      ADD CONSTRAINT "purchase_receipts_company_actor_fk"
        FOREIGN KEY ("company_id", "received_by_membership_id", "received_by_id")
        REFERENCES "company_memberships" ("company_id", "id", "user_id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "purchase_receipts_company_actor_required_check"
        CHECK ("company_id" IS NULL OR "received_by_membership_id" IS NOT NULL),
      ADD CONSTRAINT "purchase_receipts_company_id_order_unique"
        UNIQUE ("company_id", "id", "purchase_order_id")
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "purchase_receipts_company_reference_unique"
      ON "purchase_receipts" ("company_id", "reference")
      WHERE "company_id" IS NOT NULL
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "purchase_receipts_legacy_reference_unique"
      ON "purchase_receipts" ("reference")
      WHERE "company_id" IS NULL
    `);
        await queryRunner.query(`
      CREATE INDEX "purchase_receipts_company_order_created_idx"
      ON "purchase_receipts" ("company_id", "purchase_order_id", "created_at")
    `);
        await queryRunner.query(`
      ALTER TABLE "purchase_receipt_items"
      ADD COLUMN "company_id" uuid,
      ADD COLUMN "purchase_order_id" uuid
    `);
        await queryRunner.query(`
      UPDATE "purchase_receipt_items" AS item
      SET "company_id" = receipt."company_id",
          "purchase_order_id" = receipt."purchase_order_id"
      FROM "purchase_receipts" AS receipt
      WHERE receipt."id" = item."purchase_receipt_id"
    `);
        await queryRunner.query(`
      ALTER TABLE "purchase_receipt_items"
      ALTER COLUMN "purchase_order_id" SET NOT NULL,
      ADD CONSTRAINT "purchase_receipt_items_company_id_fkey"
        FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "purchase_receipt_items_company_receipt_order_fk"
        FOREIGN KEY ("company_id", "purchase_receipt_id", "purchase_order_id")
        REFERENCES "purchase_receipts" ("company_id", "id", "purchase_order_id")
        ON DELETE CASCADE,
      ADD CONSTRAINT "purchase_receipt_items_company_order_item_product_fk"
        FOREIGN KEY ("company_id", "purchase_order_id", "purchase_order_item_id", "product_id")
        REFERENCES "purchase_order_items" ("company_id", "purchase_order_id", "id", "product_id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "purchase_receipt_items_company_product_fk"
        FOREIGN KEY ("company_id", "product_id")
        REFERENCES "products" ("company_id", "id") ON DELETE RESTRICT,
      ADD CONSTRAINT "purchase_receipt_items_company_id_id_unique"
        UNIQUE ("company_id", "id")
    `);
        await queryRunner.query(`
      CREATE INDEX "purchase_receipt_items_company_receipt_idx"
      ON "purchase_receipt_items" ("company_id", "purchase_receipt_id")
    `);
        await queryRunner.query(`
      ALTER TABLE "supplier_invoices"
      DROP CONSTRAINT "supplier_invoices_supplier_number_unique",
      ADD COLUMN "company_id" uuid,
      ADD COLUMN "created_by_membership_id" uuid,
      ADD CONSTRAINT "supplier_invoices_company_id_fkey"
        FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "supplier_invoices_company_order_supplier_fk"
        FOREIGN KEY ("company_id", "purchase_order_id", "supplier_id")
        REFERENCES "purchase_orders" ("company_id", "id", "supplier_id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "supplier_invoices_company_supplier_fk"
        FOREIGN KEY ("company_id", "supplier_id")
        REFERENCES "suppliers" ("company_id", "id") ON DELETE RESTRICT,
      ADD CONSTRAINT "supplier_invoices_company_actor_fk"
        FOREIGN KEY ("company_id", "created_by_membership_id", "created_by_id")
        REFERENCES "company_memberships" ("company_id", "id", "user_id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "supplier_invoices_company_actor_required_check"
        CHECK ("company_id" IS NULL OR "created_by_membership_id" IS NOT NULL),
      ADD CONSTRAINT "supplier_invoices_company_id_id_unique"
        UNIQUE ("company_id", "id")
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "supplier_invoices_company_number_unique"
      ON "supplier_invoices" ("company_id", "supplier_id", "invoice_number")
      WHERE "company_id" IS NOT NULL
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "supplier_invoices_legacy_number_unique"
      ON "supplier_invoices" ("supplier_id", "invoice_number")
      WHERE "company_id" IS NULL
    `);
        await queryRunner.query(`
      CREATE INDEX "supplier_invoices_company_order_created_idx"
      ON "supplier_invoices" ("company_id", "purchase_order_id", "created_at")
    `);
        await queryRunner.query(`
      ALTER TABLE "supplier_payments"
      ADD COLUMN "company_id" uuid,
      ADD COLUMN "created_by_membership_id" uuid,
      ADD CONSTRAINT "supplier_payments_company_id_fkey"
        FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "supplier_payments_company_invoice_fk"
        FOREIGN KEY ("company_id", "supplier_invoice_id")
        REFERENCES "supplier_invoices" ("company_id", "id") ON DELETE RESTRICT,
      ADD CONSTRAINT "supplier_payments_company_actor_fk"
        FOREIGN KEY ("company_id", "created_by_membership_id", "created_by_id")
        REFERENCES "company_memberships" ("company_id", "id", "user_id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "supplier_payments_company_actor_required_check"
        CHECK ("company_id" IS NULL OR "created_by_membership_id" IS NOT NULL),
      ADD CONSTRAINT "supplier_payments_company_id_id_unique"
        UNIQUE ("company_id", "id")
    `);
        await queryRunner.query(`
      CREATE INDEX "supplier_payments_company_invoice_paid_idx"
      ON "supplier_payments" ("company_id", "supplier_invoice_id", "paid_at")
    `);
        await queryRunner.query(`
      ALTER TABLE "cash_movements"
      DROP CONSTRAINT "cash_movements_type_check",
      ADD CONSTRAINT "cash_movements_type_check"
        CHECK ("type" IN ('SALE', 'PRINTING', 'REFUND', 'SUPPLIER_PAYMENT', 'ADJUSTMENT'))
    `);
        await queryRunner.query(`
      ALTER TABLE "cash_movements"
      ADD COLUMN "source_supplier_payment_id" uuid,
      ADD CONSTRAINT "cash_movements_supplier_payment_fk"
        FOREIGN KEY ("source_supplier_payment_id")
        REFERENCES "supplier_payments" ("id") ON DELETE RESTRICT,
      ADD CONSTRAINT "cash_movements_company_supplier_payment_fk"
        FOREIGN KEY ("company_id", "source_supplier_payment_id")
        REFERENCES "supplier_payments" ("company_id", "id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "cash_movements_company_supplier_payment_required_check"
        CHECK (
          "company_id" IS NULL OR "type" <> 'SUPPLIER_PAYMENT'
          OR "source_supplier_payment_id" IS NOT NULL
        )
    `);
        await queryRunner.query(`
      CREATE INDEX "cash_movements_company_supplier_payment_idx"
      ON "cash_movements" ("company_id", "source_supplier_payment_id")
      WHERE "source_supplier_payment_id" IS NOT NULL
    `);
    }
    async down(queryRunner) {
        const [scopedRows] = await queryRunner.query(`
      SELECT
        (SELECT count(*) FROM "suppliers" WHERE "company_id" IS NOT NULL) +
        (SELECT count(*) FROM "supplier_catalog_items" WHERE "company_id" IS NOT NULL) +
        (SELECT count(*) FROM "purchase_orders" WHERE "company_id" IS NOT NULL) +
        (SELECT count(*) FROM "purchase_order_items" WHERE "company_id" IS NOT NULL) +
        (SELECT count(*) FROM "purchase_receipts" WHERE "company_id" IS NOT NULL) +
        (SELECT count(*) FROM "purchase_receipt_items" WHERE "company_id" IS NOT NULL) +
        (SELECT count(*) FROM "supplier_invoices" WHERE "company_id" IS NOT NULL) +
        (SELECT count(*) FROM "supplier_payments" WHERE "company_id" IS NOT NULL) +
        (SELECT count(*) FROM "cash_movements" WHERE "company_id" IS NOT NULL AND "source_supplier_payment_id" IS NOT NULL) +
        (SELECT count(*) FROM "cash_movements" WHERE "type" = 'SUPPLIER_PAYMENT')
        AS count
    `);
        if (Number(scopedRows.count) > 0) {
            throw new Error('Cannot roll back procurement company scope while tenant-scoped data exists.');
        }
        await queryRunner.query('DROP INDEX "cash_movements_company_supplier_payment_idx"');
        await queryRunner.query(`
      ALTER TABLE "cash_movements"
      DROP CONSTRAINT "cash_movements_company_supplier_payment_required_check",
      DROP CONSTRAINT "cash_movements_company_supplier_payment_fk",
      DROP CONSTRAINT "cash_movements_supplier_payment_fk",
      DROP COLUMN "source_supplier_payment_id"
    `);
        await queryRunner.query(`
      ALTER TABLE "cash_movements"
      DROP CONSTRAINT "cash_movements_type_check",
      ADD CONSTRAINT "cash_movements_type_check"
        CHECK ("type" IN ('SALE', 'PRINTING', 'REFUND', 'ADJUSTMENT'))
    `);
        await queryRunner.query('DROP INDEX "supplier_payments_company_invoice_paid_idx"');
        await queryRunner.query(`
      ALTER TABLE "supplier_payments"
      DROP CONSTRAINT "supplier_payments_company_id_id_unique",
      DROP CONSTRAINT "supplier_payments_company_actor_required_check",
      DROP CONSTRAINT "supplier_payments_company_actor_fk",
      DROP CONSTRAINT "supplier_payments_company_invoice_fk",
      DROP CONSTRAINT "supplier_payments_company_id_fkey",
      DROP COLUMN "created_by_membership_id",
      DROP COLUMN "company_id"
    `);
        await queryRunner.query('DROP INDEX "supplier_invoices_company_order_created_idx"');
        await queryRunner.query('DROP INDEX "supplier_invoices_legacy_number_unique"');
        await queryRunner.query('DROP INDEX "supplier_invoices_company_number_unique"');
        await queryRunner.query(`
      ALTER TABLE "supplier_invoices"
      DROP CONSTRAINT "supplier_invoices_company_id_id_unique",
      DROP CONSTRAINT "supplier_invoices_company_actor_required_check",
      DROP CONSTRAINT "supplier_invoices_company_actor_fk",
      DROP CONSTRAINT "supplier_invoices_company_supplier_fk",
      DROP CONSTRAINT "supplier_invoices_company_order_supplier_fk",
      DROP CONSTRAINT "supplier_invoices_company_id_fkey",
      DROP COLUMN "created_by_membership_id",
      DROP COLUMN "company_id",
      ADD CONSTRAINT "supplier_invoices_supplier_number_unique"
        UNIQUE ("supplier_id", "invoice_number")
    `);
        await queryRunner.query('DROP INDEX "purchase_receipt_items_company_receipt_idx"');
        await queryRunner.query(`
      ALTER TABLE "purchase_receipt_items"
      DROP CONSTRAINT "purchase_receipt_items_company_id_id_unique",
      DROP CONSTRAINT "purchase_receipt_items_company_product_fk",
      DROP CONSTRAINT "purchase_receipt_items_company_order_item_product_fk",
      DROP CONSTRAINT "purchase_receipt_items_company_receipt_order_fk",
      DROP CONSTRAINT "purchase_receipt_items_company_id_fkey",
      DROP COLUMN "purchase_order_id",
      DROP COLUMN "company_id"
    `);
        await queryRunner.query('DROP INDEX "purchase_receipts_company_order_created_idx"');
        await queryRunner.query('DROP INDEX "purchase_receipts_legacy_reference_unique"');
        await queryRunner.query('DROP INDEX "purchase_receipts_company_reference_unique"');
        await queryRunner.query(`
      ALTER TABLE "purchase_receipts"
      DROP CONSTRAINT "purchase_receipts_company_id_order_unique",
      DROP CONSTRAINT "purchase_receipts_company_actor_required_check",
      DROP CONSTRAINT "purchase_receipts_company_actor_fk",
      DROP CONSTRAINT "purchase_receipts_company_order_fk",
      DROP CONSTRAINT "purchase_receipts_company_id_fkey",
      DROP COLUMN "received_by_membership_id",
      DROP COLUMN "company_id",
      ADD CONSTRAINT "purchase_receipts_reference_unique" UNIQUE ("reference")
    `);
        await queryRunner.query(`
      ALTER TABLE "purchase_order_items"
      DROP CONSTRAINT "purchase_order_items_company_order_id_product_unique",
      DROP CONSTRAINT "purchase_order_items_company_id_product_unique",
      DROP CONSTRAINT "purchase_order_items_company_product_fk",
      DROP CONSTRAINT "purchase_order_items_company_catalog_product_fk",
      DROP CONSTRAINT "purchase_order_items_company_order_fk",
      DROP CONSTRAINT "purchase_order_items_company_id_fkey",
      DROP COLUMN "company_id"
    `);
        await queryRunner.query('DROP INDEX "purchase_orders_company_created_idx"');
        await queryRunner.query('DROP INDEX "purchase_orders_legacy_reference_unique"');
        await queryRunner.query('DROP INDEX "purchase_orders_company_reference_unique"');
        await queryRunner.query(`
      ALTER TABLE "purchase_orders"
      DROP CONSTRAINT "purchase_orders_company_actor_required_check",
      DROP CONSTRAINT "purchase_orders_company_actor_fk",
      DROP CONSTRAINT "purchase_orders_company_supplier_fk",
      DROP CONSTRAINT "purchase_orders_company_id_id_supplier_unique",
      DROP CONSTRAINT "purchase_orders_company_id_id_unique",
      DROP CONSTRAINT "purchase_orders_company_id_fkey",
      DROP COLUMN "created_by_membership_id",
      DROP COLUMN "company_id",
      ADD CONSTRAINT "purchase_orders_reference_unique" UNIQUE ("reference")
    `);
        await queryRunner.query('DROP INDEX "supplier_catalog_items_company_supplier_idx"');
        await queryRunner.query(`
      ALTER TABLE "supplier_catalog_items"
      DROP CONSTRAINT "supplier_catalog_items_company_id_product_id_unique",
      DROP CONSTRAINT "supplier_catalog_items_company_product_fk",
      DROP CONSTRAINT "supplier_catalog_items_company_supplier_fk",
      DROP CONSTRAINT "supplier_catalog_items_company_id_fkey",
      DROP COLUMN "company_id"
    `);
        await queryRunner.query('DROP INDEX "suppliers_company_id_idx"');
        await queryRunner.query(`
      ALTER TABLE "suppliers"
      DROP CONSTRAINT "suppliers_company_id_id_unique",
      DROP CONSTRAINT "suppliers_company_id_fkey",
      DROP COLUMN "company_id"
    `);
    }
}
//# sourceMappingURL=add-procurement-company-scope-1796503000000.js.map