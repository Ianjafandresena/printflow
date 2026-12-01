import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProductCategories1795900200000
  implements MigrationInterface
{
  name = 'AddProductCategories1795900200000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "product_categories" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" varchar(80) NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "product_categories_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "product_categories_name_unique" UNIQUE ("name")
      )
    `);
    await queryRunner.query(`
      UPDATE "products"
      SET "category" = NULL
      WHERE "category" = ''
    `);
    await queryRunner.query(`
      INSERT INTO "product_categories" ("name")
      SELECT DISTINCT "category"
      FROM "products"
      WHERE "category" IS NOT NULL
      ON CONFLICT ("name") DO NOTHING
    `);
    await queryRunner.query(`
      ALTER TABLE "products"
      ADD CONSTRAINT "products_category_fk"
      FOREIGN KEY ("category")
      REFERENCES "product_categories" ("name")
      ON UPDATE CASCADE
      ON DELETE RESTRICT
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "products"
      DROP CONSTRAINT "products_category_fk"
    `);
    await queryRunner.query('DROP TABLE "product_categories"');
  }
}
