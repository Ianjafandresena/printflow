export class AddStoreLogo1795900300000 {
    name = 'AddStoreLogo1795900300000';
    async up(queryRunner) {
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
    async down(queryRunner) {
        await queryRunner.query('DROP TABLE "store_settings"');
    }
}
//# sourceMappingURL=add-store-logo-1795900300000.js.map