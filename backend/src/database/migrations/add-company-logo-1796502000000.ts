import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCompanyLogo1796502000000 implements MigrationInterface {
  name = 'AddCompanyLogo1796502000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "companies"
      ADD COLUMN "logo_data_url" text
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM "companies" WHERE "logo_data_url" IS NOT NULL
        ) THEN
          RAISE EXCEPTION 'Cannot remove company logos while they are in use';
        END IF;
      END;
      $$
    `);
    await queryRunner.query(`
      ALTER TABLE "companies" DROP COLUMN "logo_data_url"
    `);
  }
}
