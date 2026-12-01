import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserApproval1795720000000 implements MigrationInterface {
  name = 'AddUserApproval1795720000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "users"
      ADD COLUMN "is_approved" boolean NOT NULL DEFAULT true
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "users" DROP COLUMN "is_approved"');
  }
}
