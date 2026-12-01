import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserAvatar1795810000000 implements MigrationInterface {
  name = 'AddUserAvatar1795810000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "users" ADD COLUMN "avatar_data_url" text',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "users" DROP COLUMN "avatar_data_url"',
    );
  }
}
