import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSupplierCatalogAvailability1795900800000
  implements MigrationInterface
{
  name = 'AddSupplierCatalogAvailability1795900800000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "supplier_catalog_items"
      ADD COLUMN "availability_status" varchar(20) NOT NULL DEFAULT 'AVAILABLE',
      ADD COLUMN "minimum_order_quantity" numeric(14,3),
      ADD CONSTRAINT "supplier_catalog_availability_check"
        CHECK ("availability_status" IN ('AVAILABLE', 'ON_ORDER', 'OUT_OF_STOCK')),
      ADD CONSTRAINT "supplier_catalog_minimum_order_check"
        CHECK ("minimum_order_quantity" IS NULL OR "minimum_order_quantity" > 0)
    `);
    await queryRunner.query(`
      UPDATE "supplier_catalog_items"
      SET "availability_status" = 'OUT_OF_STOCK'
      WHERE "available_quantity" = 0
    `);
    await queryRunner.query(`
      ALTER TABLE "purchase_order_items"
      ADD COLUMN "unit_type" varchar(4) NOT NULL DEFAULT 'BASE',
      ADD CONSTRAINT "purchase_order_item_unit_type_check"
        CHECK ("unit_type" IN ('BASE', 'PACK'))
    `);
    await queryRunner.query(`
      UPDATE "purchase_order_items" AS item
      SET "unit_type" = 'PACK'
      FROM "supplier_catalog_items" AS catalog
      WHERE item."catalog_item_id" = catalog."id"
        AND item."unit_label" = catalog."package_name"
        AND catalog."package_name" IS NOT NULL
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "purchase_order_items"
      DROP CONSTRAINT "purchase_order_item_unit_type_check",
      DROP COLUMN "unit_type"
    `);
    await queryRunner.query(`
      ALTER TABLE "supplier_catalog_items"
      DROP CONSTRAINT "supplier_catalog_minimum_order_check",
      DROP CONSTRAINT "supplier_catalog_availability_check",
      DROP COLUMN "minimum_order_quantity",
      DROP COLUMN "availability_status"
    `);
  }
}
