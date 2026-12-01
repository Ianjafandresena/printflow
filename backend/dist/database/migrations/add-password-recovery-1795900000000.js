export class AddPasswordRecovery1795900000000 {
    name = 'AddPasswordRecovery1795900000000';
    async up(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "users"
      ADD COLUMN "password_reset_token_hash" varchar(64),
      ADD COLUMN "password_reset_expires_at" timestamptz,
      ADD COLUMN "auth_version" integer NOT NULL DEFAULT 0
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "users_password_reset_token_hash_unique"
      ON "users" ("password_reset_token_hash")
      WHERE "password_reset_token_hash" IS NOT NULL
    `);
    }
    async down(queryRunner) {
        await queryRunner.query('DROP INDEX "users_password_reset_token_hash_unique"');
        await queryRunner.query(`
      ALTER TABLE "users"
      DROP COLUMN "password_reset_token_hash",
      DROP COLUMN "password_reset_expires_at",
      DROP COLUMN "auth_version"
    `);
    }
}
//# sourceMappingURL=add-password-recovery-1795900000000.js.map