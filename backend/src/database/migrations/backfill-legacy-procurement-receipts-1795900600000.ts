import { MigrationInterface, QueryRunner } from 'typeorm';

export class BackfillLegacyProcurementReceipts1795900600000
  implements MigrationInterface
{
  name = 'BackfillLegacyProcurementReceipts1795900600000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO "purchase_receipts" (
        "reference", "purchase_order_id", "received_by_id", "status",
        "received_at", "observations", "validated_at", "created_at"
      )
      SELECT
        'LEGACY-' || substring(replace("id"::text, '-', '') from 1 for 32),
        "id", "created_by_id", 'VALIDATED', "created_at",
        'Réception historique reconstituée lors de la mise à niveau.',
        "created_at", "created_at"
      FROM "purchase_orders"
      WHERE "status" = 'RECEIVED'
        AND NOT EXISTS (
          SELECT 1 FROM "purchase_receipts" receipt
          WHERE receipt."purchase_order_id" = "purchase_orders"."id"
        )
    `);
    await queryRunner.query(`
      INSERT INTO "purchase_receipt_items" (
        "purchase_receipt_id", "purchase_order_item_id", "product_id",
        "product_name", "accepted_quantity", "rejected_quantity"
      )
      SELECT receipt."id", item."id", item."product_id", item."product_name",
        item."base_quantity", 0
      FROM "purchase_receipts" receipt
      INNER JOIN "purchase_order_items" item
        ON item."purchase_order_id" = receipt."purchase_order_id"
      WHERE receipt."reference" LIKE 'LEGACY-%'
        AND NOT EXISTS (
          SELECT 1 FROM "purchase_receipt_items" receipt_item
          WHERE receipt_item."purchase_receipt_id" = receipt."id"
        )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "purchase_receipt_items"
      WHERE "purchase_receipt_id" IN (
        SELECT "id" FROM "purchase_receipts"
        WHERE "observations" = 'Réception historique reconstituée lors de la mise à niveau.'
      )
    `);
    await queryRunner.query(`
      DELETE FROM "purchase_receipts"
      WHERE "observations" = 'Réception historique reconstituée lors de la mise à niveau.'
    `);
  }
}
