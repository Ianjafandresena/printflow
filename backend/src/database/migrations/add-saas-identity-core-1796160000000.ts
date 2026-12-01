import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSaasIdentityCore1796160000000 implements MigrationInterface {
  name = 'AddSaasIdentityCore1796160000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "companies" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" varchar(120) NOT NULL,
        "status" varchar(20) NOT NULL DEFAULT 'ACTIVE',
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "companies_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "companies_status_check"
          CHECK ("status" IN ('ACTIVE', 'SUSPENDED', 'ARCHIVED'))
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "companies_name_idx" ON "companies" ("name")
    `);
    await queryRunner.query(`
      CREATE TABLE "company_memberships" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "company_id" uuid NOT NULL,
        "user_id" uuid NOT NULL,
        "role" varchar(20) NOT NULL,
        "status" varchar(20) NOT NULL DEFAULT 'PENDING',
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "company_memberships_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "company_memberships_role_check"
          CHECK ("role" IN ('OWNER', 'COMPANY_ADMIN', 'MANAGER', 'EMPLOYEE')),
        CONSTRAINT "company_memberships_status_check"
          CHECK ("status" IN ('PENDING', 'ACTIVE', 'SUSPENDED', 'REVOKED')),
        CONSTRAINT "company_memberships_company_user_unique"
          UNIQUE ("company_id", "user_id"),
        CONSTRAINT "company_memberships_company_id_fkey"
          FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
          ON DELETE CASCADE,
        CONSTRAINT "company_memberships_user_id_fkey"
          FOREIGN KEY ("user_id") REFERENCES "users" ("id")
          ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "company_memberships_user_id_idx"
      ON "company_memberships" ("user_id")
    `);
    await queryRunner.query(`
      CREATE TABLE "company_sessions" (
        "id" uuid NOT NULL,
        "membership_id" uuid NOT NULL,
        "expires_at" TIMESTAMPTZ NOT NULL,
        "revoked_at" TIMESTAMPTZ,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "company_sessions_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "company_sessions_membership_id_fkey"
          FOREIGN KEY ("membership_id")
          REFERENCES "company_memberships" ("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "company_sessions_membership_id_idx"
      ON "company_sessions" ("membership_id")
    `);
    await queryRunner.query(`
      CREATE TABLE "platform_admin_accounts" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL,
        "status" varchar(20) NOT NULL DEFAULT 'ACTIVE',
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "platform_admin_accounts_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "platform_admin_accounts_user_id_unique" UNIQUE ("user_id"),
        CONSTRAINT "platform_admin_accounts_status_check"
          CHECK ("status" IN ('ACTIVE', 'SUSPENDED')),
        CONSTRAINT "platform_admin_accounts_user_id_fkey"
          FOREIGN KEY ("user_id") REFERENCES "users" ("id")
          ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "platform_admin_sessions" (
        "id" uuid NOT NULL,
        "platform_admin_account_id" uuid NOT NULL,
        "expires_at" TIMESTAMPTZ NOT NULL,
        "revoked_at" TIMESTAMPTZ,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "platform_admin_sessions_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "platform_admin_sessions_account_id_fkey"
          FOREIGN KEY ("platform_admin_account_id")
          REFERENCES "platform_admin_accounts" ("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "platform_admin_sessions_account_id_idx"
      ON "platform_admin_sessions" ("platform_admin_account_id")
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "platform_admin_sessions"');
    await queryRunner.query('DROP TABLE "platform_admin_accounts"');
    await queryRunner.query('DROP TABLE "company_sessions"');
    await queryRunner.query('DROP TABLE "company_memberships"');
    await queryRunner.query('DROP TABLE "companies"');
  }
}
