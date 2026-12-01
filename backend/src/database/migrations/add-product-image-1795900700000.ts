import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProductImage1795900700000 implements MigrationInterface {
  name = 'AddProductImage1795900700000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "products"
      ADD COLUMN "image_data_url" text
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "products"
      DROP COLUMN "image_data_url"
    `);
  }
}
