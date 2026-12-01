import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddStockExitDrafts1796600000000 implements MigrationInterface {
  name = 'AddStockExitDrafts1796600000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "purchase_receipts"
      ADD CONSTRAINT "purchase_receipts_company_id_id_unique"
        UNIQUE ("company_id", "id")
    `);
    await queryRunner.query(`
      ALTER TABLE "stock_operations"
      DROP CONSTRAINT "stock_operations_status_check",
      ADD CONSTRAINT "stock_operations_status_check"
        CHECK ("status" IN ('DRAFT', 'POSTED', 'CANCELLED', 'REVERSED')),
      DROP CONSTRAINT "stock_operations_type_check",
      ADD CONSTRAINT "stock_operations_type_check"
        CHECK ("type" IN (
          'SALE', 'REFUND', 'RECEIPT', 'ADJUSTMENT', 'MANUAL_ENTRY',
          'INTERNAL_CONSUMPTION', 'PRODUCTION_CONSUMPTION', 'LOSS', 'EXPIRY',
          'SUPPLIER_RETURN', 'CUSTOMER_RETURN', 'OTHER', 'TRANSFER',
          'INVENTORY_ADJUSTMENT', 'OPENING_BALANCE', 'REVERSAL'
        )),
      ADD COLUMN "supplier_id" uuid,
      ADD COLUMN "purchase_receipt_id" uuid,
      ADD COLUMN "validated_by_id" uuid,
      ADD COLUMN "validated_by_membership_id" uuid,
      ADD COLUMN "validated_at" timestamptz,
      ADD COLUMN "cancelled_by_id" uuid,
      ADD COLUMN "cancelled_by_membership_id" uuid,
      ADD COLUMN "cancelled_at" timestamptz,
      ADD COLUMN "location_id" uuid,
      ADD CONSTRAINT "stock_operations_supplier_id_fkey"
        FOREIGN KEY ("supplier_id") REFERENCES "suppliers" ("id") ON DELETE RESTRICT,
      ADD CONSTRAINT "stock_operations_company_supplier_fk"
        FOREIGN KEY ("company_id", "supplier_id")
        REFERENCES "suppliers" ("company_id", "id") ON DELETE RESTRICT,
      ADD CONSTRAINT "stock_operations_purchase_receipt_id_fkey"
        FOREIGN KEY ("purchase_receipt_id") REFERENCES "purchase_receipts" ("id") ON DELETE RESTRICT,
      ADD CONSTRAINT "stock_operations_company_purchase_receipt_fk"
        FOREIGN KEY ("company_id", "purchase_receipt_id")
        REFERENCES "purchase_receipts" ("company_id", "id") ON DELETE RESTRICT,
      ADD CONSTRAINT "stock_operations_validator_fk"
        FOREIGN KEY ("validated_by_id") REFERENCES "users" ("id") ON DELETE RESTRICT,
      ADD CONSTRAINT "stock_operations_company_validator_fk"
        FOREIGN KEY ("company_id", "validated_by_membership_id", "validated_by_id")
        REFERENCES "company_memberships" ("company_id", "id", "user_id") ON DELETE RESTRICT,
      ADD CONSTRAINT "stock_operations_canceller_fk"
        FOREIGN KEY ("cancelled_by_id") REFERENCES "users" ("id") ON DELETE RESTRICT,
      ADD CONSTRAINT "stock_operations_company_canceller_fk"
        FOREIGN KEY ("company_id", "cancelled_by_membership_id", "cancelled_by_id")
        REFERENCES "company_memberships" ("company_id", "id", "user_id") ON DELETE RESTRICT,
      ADD CONSTRAINT "stock_operations_location_id_fkey"
        FOREIGN KEY ("location_id") REFERENCES "stock_locations" ("id") ON DELETE RESTRICT,
      ADD CONSTRAINT "stock_operations_company_location_fk"
        FOREIGN KEY ("company_id", "location_id")
        REFERENCES "stock_locations" ("company_id", "id") ON DELETE RESTRICT,
      ADD CONSTRAINT "stock_operations_validator_pair_check"
        CHECK (("validated_by_id" IS NULL) = ("validated_by_membership_id" IS NULL)),
      ADD CONSTRAINT "stock_operations_canceller_pair_check"
        CHECK (("cancelled_by_id" IS NULL) = ("cancelled_by_membership_id" IS NULL))
    `);
    await queryRunner.query(`
      CREATE INDEX "stock_operations_company_receipt_idx"
      ON "stock_operations" ("company_id", "purchase_receipt_id")
      WHERE "purchase_receipt_id" IS NOT NULL
    `);
    await queryRunner.query(`
      CREATE TABLE "stock_operation_lines" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "company_id" uuid,
        "operation_id" uuid NOT NULL,
        "product_id" uuid NOT NULL,
        "quantity" numeric(14,3) NOT NULL,
        CONSTRAINT "stock_operation_lines_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "stock_operation_lines_company_id_fkey"
          FOREIGN KEY ("company_id") REFERENCES "companies" ("id") ON DELETE CASCADE,
        CONSTRAINT "stock_operation_lines_operation_fk"
          FOREIGN KEY ("company_id", "operation_id")
          REFERENCES "stock_operations" ("company_id", "id") ON DELETE CASCADE,
        CONSTRAINT "stock_operation_lines_operation_id_fkey"
          FOREIGN KEY ("operation_id") REFERENCES "stock_operations" ("id") ON DELETE CASCADE,
        CONSTRAINT "stock_operation_lines_product_fk"
          FOREIGN KEY ("company_id", "product_id")
          REFERENCES "products" ("company_id", "id") ON DELETE RESTRICT,
        CONSTRAINT "stock_operation_lines_product_id_fkey"
          FOREIGN KEY ("product_id") REFERENCES "products" ("id") ON DELETE RESTRICT,
        CONSTRAINT "stock_operation_lines_quantity_check" CHECK ("quantity" > 0)
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "stock_operation_lines_company_operation_product_unique"
      ON "stock_operation_lines" ("company_id", "operation_id", "product_id")
      WHERE "company_id" IS NOT NULL
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "stock_operation_lines_legacy_operation_product_unique"
      ON "stock_operation_lines" ("operation_id", "product_id")
      WHERE "company_id" IS NULL
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    const [{ draft_count }] = (await queryRunner.query(
      `SELECT count(*)::integer AS draft_count
       FROM "stock_operations"
       WHERE "status" IN ('DRAFT', 'CANCELLED')
          OR "supplier_id" IS NOT NULL
          OR "purchase_receipt_id" IS NOT NULL
          OR "validated_at" IS NOT NULL
          OR "cancelled_at" IS NOT NULL
          OR "type" = 'REVERSAL'`,
    )) as Array<{ draft_count: number }>;
    if (Number(draft_count) > 0) {
      throw new Error('Cannot remove stock exit drafts after they have been recorded.');
    }

    await queryRunner.query(`
      DROP INDEX "stock_operation_lines_company_operation_product_unique",
      DROP INDEX "stock_operation_lines_legacy_operation_product_unique",
      DROP TABLE "stock_operation_lines"
    `);
    await queryRunner.query('DROP INDEX "stock_operations_company_receipt_idx"');
    await queryRunner.query(`
      ALTER TABLE "stock_operations"
      DROP CONSTRAINT "stock_operations_canceller_pair_check",
      DROP CONSTRAINT "stock_operations_validator_pair_check",
      DROP CONSTRAINT "stock_operations_company_canceller_fk",
      DROP CONSTRAINT "stock_operations_canceller_fk",
      DROP CONSTRAINT "stock_operations_company_validator_fk",
      DROP CONSTRAINT "stock_operations_validator_fk",
      DROP CONSTRAINT "stock_operations_company_location_fk",
      DROP CONSTRAINT "stock_operations_location_id_fkey",
      DROP CONSTRAINT "stock_operations_company_purchase_receipt_fk",
      DROP CONSTRAINT "stock_operations_purchase_receipt_id_fkey",
      DROP CONSTRAINT "stock_operations_company_supplier_fk",
      DROP CONSTRAINT "stock_operations_supplier_id_fkey",
      DROP COLUMN "cancelled_at",
      DROP COLUMN "cancelled_by_membership_id",
      DROP COLUMN "cancelled_by_id",
      DROP COLUMN "validated_at",
      DROP COLUMN "validated_by_membership_id",
      DROP COLUMN "validated_by_id",
      DROP COLUMN "purchase_receipt_id",
      DROP COLUMN "supplier_id",
      DROP COLUMN "location_id",
      DROP CONSTRAINT "stock_operations_type_check",
      ADD CONSTRAINT "stock_operations_type_check"
        CHECK ("type" IN (
          'SALE', 'REFUND', 'RECEIPT', 'ADJUSTMENT', 'MANUAL_ENTRY',
          'INTERNAL_CONSUMPTION', 'PRODUCTION_CONSUMPTION', 'LOSS', 'EXPIRY',
          'SUPPLIER_RETURN', 'CUSTOMER_RETURN', 'OTHER', 'TRANSFER',
          'INVENTORY_ADJUSTMENT', 'OPENING_BALANCE'
        )),
      DROP CONSTRAINT "stock_operations_status_check",
      ADD CONSTRAINT "stock_operations_status_check"
        CHECK ("status" IN ('POSTED', 'REVERSED'))
    `);
    await queryRunner.query(`
      ALTER TABLE "purchase_receipts"
      DROP CONSTRAINT "purchase_receipts_company_id_id_unique"
    `);
  }
}
