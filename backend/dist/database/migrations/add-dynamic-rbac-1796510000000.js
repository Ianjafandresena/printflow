import { COMPANY_PERMISSIONS, PLATFORM_PERMISSIONS, ROLE_SEEDS } from '../../rbac/role-permission.matrix.js';
import { PermissionCode } from '../../rbac/permission-codes.js';
import { RoleScope } from '../../rbac/role-scope.enum.js';
export class AddDynamicRbac1796510000000 {
    name = 'AddDynamicRbac1796510000000';
    async up(queryRunner) {
        await queryRunner.query(`
      CREATE TABLE "roles" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "code" varchar(60) NOT NULL,
        "scope" varchar(10) NOT NULL,
        "display_name" varchar(100) NOT NULL,
        "is_primary_owner" boolean NOT NULL DEFAULT false,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "roles_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "roles_code_unique" UNIQUE ("code"),
        CONSTRAINT "roles_id_scope_unique" UNIQUE ("id", "scope"),
        CONSTRAINT "roles_scope_check"
          CHECK ("scope" IN ('COMPANY', 'PLATFORM')),
        CONSTRAINT "roles_owner_scope_check"
          CHECK (NOT "is_primary_owner" OR "scope" = 'COMPANY')
      )
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "roles_one_primary_owner_unique"
      ON "roles" ("scope") WHERE "is_primary_owner" = true
    `);
        await queryRunner.query(`
      CREATE TABLE "permissions" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "code" varchar(100) NOT NULL,
        "scope" varchar(10) NOT NULL,
        "description" varchar(180) NOT NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "permissions_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "permissions_code_unique" UNIQUE ("code"),
        CONSTRAINT "permissions_id_scope_unique" UNIQUE ("id", "scope"),
        CONSTRAINT "permissions_scope_check"
          CHECK ("scope" IN ('COMPANY', 'PLATFORM'))
      )
    `);
        await queryRunner.query(`
      CREATE TABLE "role_permissions" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "role_id" uuid NOT NULL,
        "permission_id" uuid NOT NULL,
        "scope" varchar(10) NOT NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "role_permissions_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "role_permissions_role_permission_unique"
          UNIQUE ("role_id", "permission_id"),
        CONSTRAINT "role_permissions_scope_check"
          CHECK ("scope" IN ('COMPANY', 'PLATFORM')),
        CONSTRAINT "role_permissions_role_scope_fk"
          FOREIGN KEY ("role_id", "scope")
          REFERENCES "roles" ("id", "scope") ON DELETE CASCADE,
        CONSTRAINT "role_permissions_permission_scope_fk"
          FOREIGN KEY ("permission_id", "scope")
          REFERENCES "permissions" ("id", "scope") ON DELETE CASCADE
      )
    `);
        for (const [code, description, scope] of [
            ...COMPANY_PERMISSIONS.map(([permissionCode, label]) => [
                permissionCode,
                label,
                RoleScope.COMPANY,
            ]),
            ...PLATFORM_PERMISSIONS.map(([permissionCode, label]) => [
                permissionCode,
                label,
                RoleScope.PLATFORM,
            ]),
        ]) {
            await queryRunner.query(`INSERT INTO "permissions" ("code", "scope", "description")
         VALUES ($1, $2, $3)`, [code, scope, description]);
        }
        for (const seed of ROLE_SEEDS) {
            const [role] = await queryRunner.query(`INSERT INTO "roles" ("code", "scope", "display_name", "is_primary_owner")
         VALUES ($1, $2, $3, $4) RETURNING "id"`, [seed.code, seed.scope, seed.displayName, seed.isPrimaryOwner]);
            for (const permissionCode of seed.permissions.filter((code) => code !== PermissionCode.cashReportRead)) {
                const [permission] = await queryRunner.query(`SELECT "id" FROM "permissions" WHERE "code" = $1 AND "scope" = $2`, [permissionCode, seed.scope]);
                if (!role?.id || !permission?.id) {
                    throw new Error(`RBAC seed is inconsistent for ${seed.code}:${permissionCode}.`);
                }
                await queryRunner.query(`INSERT INTO "role_permissions" ("role_id", "permission_id", "scope")
           VALUES ($1, $2, $3)`, [role.id, permission.id, seed.scope]);
            }
        }
        await queryRunner.query(`
      ALTER TABLE "company_memberships"
      ADD COLUMN "role_id" uuid,
      ADD COLUMN "role_scope" varchar(10) NOT NULL DEFAULT 'COMPANY'
    `);
        await queryRunner.query(`
      UPDATE "company_memberships" AS membership
      SET "role_id" = role."id"
      FROM "roles" AS role
      WHERE role."scope" = 'COMPANY'
        AND role."code" = membership."role"
    `);
        const [{ missingMembershipRoles }] = await queryRunner.query(`
      SELECT COUNT(*)::int AS "missingMembershipRoles"
      FROM "company_memberships"
      WHERE "role_id" IS NULL
    `);
        if (missingMembershipRoles > 0) {
            throw new Error(`RBAC migration refused: ${missingMembershipRoles} memberships have an unknown role code.`);
        }
        await queryRunner.query(`
      ALTER TABLE "company_memberships"
      ALTER COLUMN "role_id" SET NOT NULL,
      ADD CONSTRAINT "company_memberships_role_scope_check"
        CHECK ("role_scope" = 'COMPANY'),
      ADD CONSTRAINT "company_memberships_role_scope_fk"
        FOREIGN KEY ("role_id", "role_scope")
        REFERENCES "roles" ("id", "scope") ON DELETE RESTRICT
    `);
        await queryRunner.query(`
      CREATE INDEX "company_memberships_role_id_idx"
      ON "company_memberships" ("role_id")
    `);
        await queryRunner.query(`
      ALTER TABLE "platform_admin_accounts"
      ADD COLUMN "role_id" uuid,
      ADD COLUMN "role_scope" varchar(10) NOT NULL DEFAULT 'PLATFORM'
    `);
        await queryRunner.query(`
      UPDATE "platform_admin_accounts" AS account
      SET "role_id" = role."id"
      FROM "roles" AS role
      WHERE role."scope" = 'PLATFORM'
        AND role."code" = 'SUPER_ADMIN'
    `);
        const [{ missingPlatformRoles }] = await queryRunner.query(`
      SELECT COUNT(*)::int AS "missingPlatformRoles"
      FROM "platform_admin_accounts"
      WHERE "role_id" IS NULL
    `);
        if (missingPlatformRoles > 0) {
            throw new Error(`RBAC migration refused: ${missingPlatformRoles} platform accounts could not be assigned SUPER_ADMIN.`);
        }
        await queryRunner.query(`
      ALTER TABLE "platform_admin_accounts"
      ALTER COLUMN "role_id" SET NOT NULL,
      ADD CONSTRAINT "platform_admin_accounts_role_scope_check"
        CHECK ("role_scope" = 'PLATFORM'),
      ADD CONSTRAINT "platform_admin_accounts_role_scope_fk"
        FOREIGN KEY ("role_id", "role_scope")
        REFERENCES "roles" ("id", "scope") ON DELETE RESTRICT
    `);
        await queryRunner.query(`
      CREATE INDEX "platform_admin_accounts_role_id_idx"
      ON "platform_admin_accounts" ("role_id")
    `);
        await queryRunner.query(`
      CREATE FUNCTION "protect_last_company_owner"()
      RETURNS trigger AS $$
      DECLARE
        remaining_owners integer;
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM "companies" WHERE "id" = OLD."company_id"
        ) THEN
          IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
          RETURN NEW;
        END IF;

        IF OLD."status" = 'ACTIVE'
          AND EXISTS (
            SELECT 1 FROM "roles"
            WHERE "id" = OLD."role_id"
              AND "scope" = 'COMPANY'
              AND "is_primary_owner" = true
          )
          AND (
            TG_OP = 'DELETE'
            OR NEW."company_id" IS DISTINCT FROM OLD."company_id"
            OR NEW."role_id" IS DISTINCT FROM OLD."role_id"
            OR NEW."status" IS DISTINCT FROM 'ACTIVE'
          )
        THEN
          SELECT COUNT(*)::int INTO remaining_owners
          FROM "company_memberships" AS membership
          INNER JOIN "roles" AS role
            ON role."id" = membership."role_id"
           AND role."scope" = membership."role_scope"
          WHERE membership."company_id" = OLD."company_id"
            AND membership."status" = 'ACTIVE'
            AND membership."id" <> OLD."id"
            AND role."is_primary_owner" = true;

          IF remaining_owners = 0 THEN
            RAISE EXCEPTION 'Cannot remove or demote the last active company owner.'
              USING ERRCODE = '23514',
                    CONSTRAINT = 'company_memberships_last_owner_check';
          END IF;
        END IF;

        IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql
    `);
        await queryRunner.query(`
      CREATE CONSTRAINT TRIGGER "company_memberships_last_owner_trigger"
      AFTER UPDATE OF "company_id", "role_id", "status" OR DELETE
      ON "company_memberships"
      DEFERRABLE INITIALLY DEFERRED
      FOR EACH ROW EXECUTE FUNCTION "protect_last_company_owner"()
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`
      DROP TRIGGER "company_memberships_last_owner_trigger"
      ON "company_memberships"
    `);
        await queryRunner.query('DROP FUNCTION "protect_last_company_owner"()');
        await queryRunner.query(`
      ALTER TABLE "platform_admin_accounts"
      DROP CONSTRAINT "platform_admin_accounts_role_scope_fk",
      DROP CONSTRAINT "platform_admin_accounts_role_scope_check"
    `);
        await queryRunner.query(`
      DROP INDEX "platform_admin_accounts_role_id_idx"
    `);
        await queryRunner.query(`
      ALTER TABLE "platform_admin_accounts"
      DROP COLUMN "role_scope",
      DROP COLUMN "role_id"
    `);
        await queryRunner.query(`
      ALTER TABLE "company_memberships"
      DROP CONSTRAINT "company_memberships_role_scope_fk",
      DROP CONSTRAINT "company_memberships_role_scope_check"
    `);
        await queryRunner.query(`
      DROP INDEX "company_memberships_role_id_idx"
    `);
        await queryRunner.query(`
      ALTER TABLE "company_memberships"
      DROP COLUMN "role_scope",
      DROP COLUMN "role_id"
    `);
        await queryRunner.query('DROP TABLE "role_permissions"');
        await queryRunner.query('DROP TABLE "permissions"');
        await queryRunner.query('DROP TABLE "roles"');
    }
}
//# sourceMappingURL=add-dynamic-rbac-1796510000000.js.map