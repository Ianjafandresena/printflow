import { MigrationInterface, QueryRunner } from 'typeorm';
import { PermissionCode } from '../../rbac/permission-codes.js';
import { MembershipRole } from '../../companies/company.enums.js';

export class AddCompanyCashReportPermission1796511000000 implements MigrationInterface {
  name = 'AddCompanyCashReportPermission1796511000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `INSERT INTO "role_permissions" ("role_id", "permission_id", "scope")
       SELECT role."id", permission."id", 'COMPANY'
       FROM "roles" AS role
       CROSS JOIN "permissions" AS permission
       WHERE role."scope" = 'COMPANY'
         AND role."code" IN ($1, $2)
         AND permission."scope" = 'COMPANY'
         AND permission."code" = $3
       ON CONFLICT ("role_id", "permission_id") DO NOTHING`,
      [
        MembershipRole.OWNER,
        MembershipRole.COMPANY_ADMIN,
        PermissionCode.cashReportRead,
      ],
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM "role_permissions" AS role_permission
       USING "roles" AS role, "permissions" AS permission
       WHERE role_permission."role_id" = role."id"
         AND role_permission."permission_id" = permission."id"
         AND role_permission."scope" = 'COMPANY'
         AND role."code" IN ($1, $2)
         AND permission."code" = $3`,
      [
        MembershipRole.OWNER,
        MembershipRole.COMPANY_ADMIN,
        PermissionCode.cashReportRead,
      ],
    );
  }
}
