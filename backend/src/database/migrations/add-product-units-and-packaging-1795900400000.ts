import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProductUnitsAndPackaging1795900400000
  implements MigrationInterface
{
  name = 'AddProductUnitsAndPackaging1795900400000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "products"
      ADD COLUMN "unit_code" varchar(10) NOT NULL DEFAULT 'PCE',
      ADD COLUMN "package_name" varchar(40),
      ADD COLUMN "package_quantity" numeric(14,3),
      ADD COLUMN "package_price" numeric(14,2)
    `);
    await queryRunner.query(`
      ALTER TABLE "products"
      ALTER COLUMN "stock_quantity" TYPE numeric(14,3)
        USING "stock_quantity"::numeric,
      ALTER COLUMN "minimum_stock" TYPE numeric(14,3)
        USING "minimum_stock"::numeric,
      ADD CONSTRAINT "products_package_fields_check"
        CHECK (
          ("package_name" IS NULL AND "package_quantity" IS NULL AND "package_price" IS NULL)
          OR (
            "package_name" IS NOT NULL
            AND "package_quantity" IS NOT NULL AND "package_quantity" > 0
            AND "package_price" IS NOT NULL AND "package_price" > 0
          )
        ),
      ADD CONSTRAINT "products_unit_code_check"
        CHECK ("unit_code" IN ('PCE', 'CL', 'ML', 'L', 'G', 'KG', 'CM', 'M'))
    `);
    await queryRunner.query(`
      ALTER TABLE "stock_movements"
      ALTER COLUMN "quantity_change" TYPE numeric(14,3)
        USING "quantity_change"::numeric,
      ALTER COLUMN "stock_before" TYPE numeric(14,3)
        USING "stock_before"::numeric,
      ALTER COLUMN "stock_after" TYPE numeric(14,3)
        USING "stock_after"::numeric
    `);
    await queryRunner.query(`
      ALTER TABLE "sale_items"
      ALTER COLUMN "quantity" TYPE numeric(14,3)
        USING "quantity"::numeric,
      ADD COLUMN "base_quantity" numeric(14,3),
      ADD COLUMN "unit_label" varchar(40) NOT NULL DEFAULT 'pce'
    `);
    await queryRunner.query(`
      UPDATE "sale_items" SET "base_quantity" = "quantity"
    `);
    await queryRunner.query(`
      ALTER TABLE "sale_items"
      ALTER COLUMN "base_quantity" SET NOT NULL
    `);
    await queryRunner.query(`
      ALTER TABLE "supplier_catalog_items"
      ALTER COLUMN "unit_price" DROP NOT NULL,
      ALTER COLUMN "available_quantity" TYPE numeric(14,3)
        USING "available_quantity"::numeric,
      ADD COLUMN "package_name" varchar(40),
      ADD COLUMN "package_quantity" numeric(14,3),
      ADD COLUMN "package_price" numeric(14,2),
      ADD CONSTRAINT "supplier_catalog_price_check"
        CHECK (
          ("unit_price" IS NOT NULL AND "unit_price" > 0)
          OR ("package_price" IS NOT NULL AND "package_price" > 0)
        ),
      ADD CONSTRAINT "supplier_catalog_package_check"
        CHECK (
          ("package_name" IS NULL AND "package_quantity" IS NULL AND "package_price" IS NULL)
          OR (
            "package_name" IS NOT NULL
            AND "package_quantity" IS NOT NULL AND "package_quantity" > 0
            AND "package_price" IS NOT NULL AND "package_price" > 0
          )
        )
    `);
    await queryRunner.query(`
      ALTER TABLE "purchase_order_items"
      ALTER COLUMN "quantity" TYPE numeric(14,3)
        USING "quantity"::numeric,
      ADD COLUMN "base_quantity" numeric(14,3),
      ADD COLUMN "unit_label" varchar(40) NOT NULL DEFAULT 'pce'
    `);
    await queryRunner.query(`
      UPDATE "purchase_order_items" SET "base_quantity" = "quantity"
    `);
    await queryRunner.query(`
      ALTER TABLE "purchase_order_items"
      ALTER COLUMN "base_quantity" SET NOT NULL
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "purchase_order_items"
      DROP COLUMN "base_quantity",
      DROP COLUMN "unit_label",
      ALTER COLUMN "quantity" TYPE integer USING round("quantity")::integer
    `);
    await queryRunner.query(`
      UPDATE "supplier_catalog_items"
      SET "unit_price" = round("package_price" / "package_quantity", 2)
      WHERE "unit_price" IS NULL
    `);
    await queryRunner.query(`
      ALTER TABLE "supplier_catalog_items"
      DROP CONSTRAINT "supplier_catalog_price_check",
      DROP CONSTRAINT "supplier_catalog_package_check",
      DROP COLUMN "package_name",
      DROP COLUMN "package_quantity",
      DROP COLUMN "package_price",
      ALTER COLUMN "unit_price" SET NOT NULL,
      ALTER COLUMN "available_quantity" TYPE integer USING round("available_quantity")::integer
    `);
    await queryRunner.query(`
      ALTER TABLE "sale_items"
      DROP COLUMN "base_quantity",
      DROP COLUMN "unit_label",
      ALTER COLUMN "quantity" TYPE integer USING round("quantity")::integer
    `);
    await queryRunner.query(`
      ALTER TABLE "stock_movements"
      ALTER COLUMN "quantity_change" TYPE integer USING round("quantity_change")::integer,
      ALTER COLUMN "stock_before" TYPE integer USING round("stock_before")::integer,
      ALTER COLUMN "stock_after" TYPE integer USING round("stock_after")::integer
    `);
    await queryRunner.query(`
      ALTER TABLE "products"
      DROP CONSTRAINT "products_package_fields_check",
      DROP CONSTRAINT "products_unit_code_check",
      ALTER COLUMN "stock_quantity" TYPE integer USING round("stock_quantity")::integer,
      ALTER COLUMN "minimum_stock" TYPE integer USING round("minimum_stock")::integer,
      DROP COLUMN "unit_code",
      DROP COLUMN "package_name",
      DROP COLUMN "package_quantity",
      DROP COLUMN "package_price"
    `);
  }
}
