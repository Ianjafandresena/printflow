import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddStoreLogo1795900300000 implements MigrationInterface {
  name = 'AddStoreLogo1795900300000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "store_settings" (
        "id" varchar(20) NOT NULL,
        "logo_data_url" text,
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "store_settings_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "store_settings_id_check" CHECK ("id" = 'store')
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "store_settings"');
  }
}
