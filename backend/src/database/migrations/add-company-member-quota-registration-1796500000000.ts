import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCompanyMemberQuotaRegistration1796500000000
  implements MigrationInterface
{
  name = 'AddCompanyMemberQuotaRegistration1796500000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "companies"
      ADD COLUMN "member_limit" integer NOT NULL DEFAULT 2,
      ADD CONSTRAINT "companies_member_limit_positive_check"
        CHECK ("member_limit" > 0)
    `);
    await queryRunner.query(`
      ALTER TABLE "users"
      ADD COLUMN "terms_accepted_at" timestamptz
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM "companies" WHERE "member_limit" <> 2
        ) THEN
          RAISE EXCEPTION
            'Cannot remove customized company member limits';
        END IF;
        IF EXISTS (
          SELECT 1 FROM "users" WHERE "terms_accepted_at" IS NOT NULL
        ) THEN
          RAISE EXCEPTION
            'Cannot remove recorded terms acceptance timestamps';
        END IF;
      END;
      $$
    `);
    await queryRunner.query(`
      ALTER TABLE "users" DROP COLUMN "terms_accepted_at"
    `);
    await queryRunner.query(`
      ALTER TABLE "companies"
      DROP CONSTRAINT "companies_member_limit_positive_check",
      DROP COLUMN "member_limit"
    `);
  }
}
