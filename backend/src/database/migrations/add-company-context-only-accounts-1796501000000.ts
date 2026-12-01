import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCompanyContextOnlyAccounts1796501000000
  implements MigrationInterface
{
  name = 'AddCompanyContextOnlyAccounts1796501000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "users"
      ADD COLUMN "requires_company_context" boolean NOT NULL DEFAULT false
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM "users" WHERE "requires_company_context" = true
        ) THEN
          RAISE EXCEPTION
            'Cannot enable legacy access for company-context-only identities';
        END IF;
      END;
      $$
    `);
    await queryRunner.query(`
      ALTER TABLE "users" DROP COLUMN "requires_company_context"
    `);
  }
}
