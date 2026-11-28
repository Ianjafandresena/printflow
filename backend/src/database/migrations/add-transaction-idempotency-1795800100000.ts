import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTransactionIdempotency1795800100000
  implements MigrationInterface
{
  name = 'AddTransactionIdempotency1795800100000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "sales" ADD COLUMN "idempotency_key" uuid',
    );
    await queryRunner.query(`
      CREATE UNIQUE INDEX "sales_idempotency_key_unique"
      ON "sales" ("idempotency_key")
      WHERE "idempotency_key" IS NOT NULL
    `);
    await queryRunner.query(
      'ALTER TABLE "printing_jobs" ADD COLUMN "idempotency_key" uuid',
    );
    await queryRunner.query(`
      CREATE UNIQUE INDEX "printing_jobs_idempotency_key_unique"
      ON "printing_jobs" ("idempotency_key")
      WHERE "idempotency_key" IS NOT NULL
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX "printing_jobs_idempotency_key_unique"');
    await queryRunner.query(
      'ALTER TABLE "printing_jobs" DROP COLUMN "idempotency_key"',
    );
    await queryRunner.query('DROP INDEX "sales_idempotency_key_unique"');
    await queryRunner.query(
      'ALTER TABLE "sales" DROP COLUMN "idempotency_key"',
    );
  }
}
