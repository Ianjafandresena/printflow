export class CreateUsers1764030000000 {
    name = 'CreateUsers1764030000000';
    async up(queryRunner) {
        await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "email" varchar(254) NOT NULL,
        "password_hash" varchar(255) NOT NULL,
        "first_name" varchar(80) NOT NULL,
        "last_name" varchar(80) NOT NULL,
        "role" varchar(20) NOT NULL DEFAULT 'EMPLOYEE',
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "users_role_check"
          CHECK ("role" IN ('ADMIN', 'MANAGER', 'EMPLOYEE')),
        CONSTRAINT "users_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "users_email_unique" UNIQUE ("email")
      )
    `);
    }
    async down(queryRunner) {
        await queryRunner.query('DROP TABLE "users"');
    }
}
//# sourceMappingURL=create-users-1764030000000.js.map