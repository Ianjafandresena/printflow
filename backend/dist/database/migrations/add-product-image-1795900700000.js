export class AddProductImage1795900700000 {
    name = 'AddProductImage1795900700000';
    async up(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "products"
      ADD COLUMN "image_data_url" text
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "products"
      DROP COLUMN "image_data_url"
    `);
    }
}
//# sourceMappingURL=add-product-image-1795900700000.js.map