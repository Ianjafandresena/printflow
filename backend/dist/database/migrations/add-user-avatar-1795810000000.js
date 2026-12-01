export class AddUserAvatar1795810000000 {
    name = 'AddUserAvatar1795810000000';
    async up(queryRunner) {
        await queryRunner.query('ALTER TABLE "users" ADD COLUMN "avatar_data_url" text');
    }
    async down(queryRunner) {
        await queryRunner.query('ALTER TABLE "users" DROP COLUMN "avatar_data_url"');
    }
}
//# sourceMappingURL=add-user-avatar-1795810000000.js.map