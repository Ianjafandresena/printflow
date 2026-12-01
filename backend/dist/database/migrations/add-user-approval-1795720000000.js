export class AddUserApproval1795720000000 {
    name = 'AddUserApproval1795720000000';
    async up(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "users"
      ADD COLUMN "is_approved" boolean NOT NULL DEFAULT true
    `);
    }
    async down(queryRunner) {
        await queryRunner.query('ALTER TABLE "users" DROP COLUMN "is_approved"');
    }
}
//# sourceMappingURL=add-user-approval-1795720000000.js.map