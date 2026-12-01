import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProcurementLifecycle1795900500000 implements MigrationInterface {
  name = 'AddProcurementLifecycle1795900500000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "products"
      ADD COLUMN "maximum_stock" numeric(14,3)
        CHECK ("maximum_stock" IS NULL OR "maximum_stock" >= "minimum_stock")
    `);
    await queryRunner.query(`
      ALTER TABLE "suppliers"
      ADD COLUMN "fiscal_number" varchar(80),
      ADD COLUMN "payment_terms" varchar(160),
      ADD COLUMN "usual_lead_time_days" integer
        CHECK ("usual_lead_time_days" IS NULL OR "usual_lead_time_days" >= 0)
    `);
    await queryRunner.query(`
      ALTER TABLE "purchase_orders"
      DROP CONSTRAINT IF EXISTS "purchase_orders_status_check"
    `);
    await queryRunner.query(`
      UPDATE "purchase_orders"
      SET "status" = CASE "status"
        WHEN 'SUBMITTED' THEN 'SENT'
        WHEN 'CONFIRMED' THEN 'VALIDATED'
        ELSE "status"
      END
    `);
    await queryRunner.query(`
      ALTER TABLE "purchase_orders"
      ALTER COLUMN "status" SET DEFAULT 'DRAFT',
      ADD CONSTRAINT "purchase_orders_status_check"
        CHECK ("status" IN ('DRAFT', 'PENDING_VALIDATION', 'VALIDATED', 'SENT',
          'PARTIALLY_RECEIVED', 'RECEIVED', 'CANCELLED')),
      ADD COLUMN "expected_delivery_date" date
    `);
    await queryRunner.query(`
      CREATE TABLE "purchase_receipts" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "reference" varchar(40) NOT NULL,
        "purchase_order_id" uuid NOT NULL,
        "received_by_id" uuid NOT NULL,
        "status" varchar(20) NOT NULL DEFAULT 'DRAFT'
          CHECK ("status" IN ('DRAFT', 'VALIDATED', 'CANCELLED')),
        "received_at" timestamptz NOT NULL DEFAULT now(),
        "delivery_note" varchar(120),
        "observations" text,
        "excess_authorized" boolean NOT NULL DEFAULT false,
        "validated_at" timestamptz,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "purchase_receipts_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "purchase_receipts_reference_unique" UNIQUE ("reference"),
        CONSTRAINT "purchase_receipts_order_fk" FOREIGN KEY ("purchase_order_id")
          REFERENCES "purchase_orders"("id") ON DELETE RESTRICT,
        CONSTRAINT "purchase_receipts_user_fk" FOREIGN KEY ("received_by_id")
          REFERENCES "users"("id") ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "purchase_receipt_items" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "purchase_receipt_id" uuid NOT NULL,
        "purchase_order_item_id" uuid NOT NULL,
        "product_id" uuid NOT NULL,
        "product_name" varchar(160) NOT NULL,
        "accepted_quantity" numeric(14,3) NOT NULL CHECK ("accepted_quantity" >= 0),
        "rejected_quantity" numeric(14,3) NOT NULL CHECK ("rejected_quantity" >= 0),
        "observations" text,
        CONSTRAINT "purchase_receipt_items_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "purchase_receipt_items_receipt_fk" FOREIGN KEY ("purchase_receipt_id")
          REFERENCES "purchase_receipts"("id") ON DELETE CASCADE,
        CONSTRAINT "purchase_receipt_items_order_item_fk" FOREIGN KEY ("purchase_order_item_id")
          REFERENCES "purchase_order_items"("id") ON DELETE RESTRICT,
        CONSTRAINT "purchase_receipt_items_product_fk" FOREIGN KEY ("product_id")
          REFERENCES "products"("id") ON DELETE RESTRICT,
        CONSTRAINT "purchase_receipt_items_quantity_check"
          CHECK ("accepted_quantity" + "rejected_quantity" > 0),
        CONSTRAINT "purchase_receipt_items_receipt_order_item_unique"
          UNIQUE ("purchase_receipt_id", "purchase_order_item_id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "supplier_invoices" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "purchase_order_id" uuid NOT NULL,
        "supplier_id" uuid NOT NULL,
        "invoice_number" varchar(100) NOT NULL,
        "total" numeric(16,2) NOT NULL CHECK ("total" > 0),
        "status" varchar(20) NOT NULL DEFAULT 'TO_VERIFY'
          CHECK ("status" IN ('TO_VERIFY', 'VALIDATED', 'DISPUTED')),
        "invoice_date" date,
        "due_date" date,
        "observations" text,
        "created_by_id" uuid NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "supplier_invoices_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "supplier_invoices_supplier_number_unique"
          UNIQUE ("supplier_id", "invoice_number"),
        CONSTRAINT "supplier_invoices_order_fk" FOREIGN KEY ("purchase_order_id")
          REFERENCES "purchase_orders"("id") ON DELETE RESTRICT,
        CONSTRAINT "supplier_invoices_supplier_fk" FOREIGN KEY ("supplier_id")
          REFERENCES "suppliers"("id") ON DELETE RESTRICT,
        CONSTRAINT "supplier_invoices_user_fk" FOREIGN KEY ("created_by_id")
          REFERENCES "users"("id") ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "supplier_payments" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "supplier_invoice_id" uuid NOT NULL,
        "amount" numeric(16,2) NOT NULL CHECK ("amount" > 0),
        "payment_method" varchar(30) NOT NULL
          CHECK ("payment_method" IN ('CASH', 'MOBILE_MONEY', 'BANK_TRANSFER', 'CHECK', 'OTHER')),
        "paid_at" timestamptz NOT NULL DEFAULT now(),
        "reference" varchar(120),
        "observations" text,
        "created_by_id" uuid NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "supplier_payments_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "supplier_payments_invoice_fk" FOREIGN KEY ("supplier_invoice_id")
          REFERENCES "supplier_invoices"("id") ON DELETE RESTRICT,
        CONSTRAINT "supplier_payments_user_fk" FOREIGN KEY ("created_by_id")
          REFERENCES "users"("id") ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(
      'CREATE INDEX "purchase_receipts_order_created_idx" ON "purchase_receipts" ("purchase_order_id", "created_at")',
    );
    await queryRunner.query(
      'CREATE INDEX "supplier_invoices_order_created_idx" ON "supplier_invoices" ("purchase_order_id", "created_at")',
    );
    await queryRunner.query(
      'CREATE INDEX "supplier_payments_invoice_paid_idx" ON "supplier_payments" ("supplier_invoice_id", "paid_at")',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "supplier_payments"');
    await queryRunner.query('DROP TABLE "supplier_invoices"');
    await queryRunner.query('DROP TABLE "purchase_receipt_items"');
    await queryRunner.query('DROP TABLE "purchase_receipts"');
    await queryRunner.query(`
      ALTER TABLE "purchase_orders"
      DROP CONSTRAINT "purchase_orders_status_check"
    `);
    await queryRunner.query(`
      UPDATE "purchase_orders"
      SET "status" = CASE "status"
        WHEN 'SENT' THEN 'SUBMITTED'
        WHEN 'VALIDATED' THEN 'CONFIRMED'
        WHEN 'DRAFT' THEN 'SUBMITTED'
        WHEN 'PENDING_VALIDATION' THEN 'SUBMITTED'
        WHEN 'PARTIALLY_RECEIVED' THEN 'CONFIRMED'
        ELSE "status"
      END
    `);
    await queryRunner.query(`
      ALTER TABLE "purchase_orders"
      DROP COLUMN "expected_delivery_date",
      ALTER COLUMN "status" SET DEFAULT 'SUBMITTED',
      ADD CONSTRAINT "purchase_orders_status_check"
        CHECK ("status" IN ('SUBMITTED', 'CONFIRMED', 'RECEIVED', 'CANCELLED'))
    `);
    await queryRunner.query(`
      ALTER TABLE "suppliers"
      DROP COLUMN "usual_lead_time_days",
      DROP COLUMN "payment_terms",
      DROP COLUMN "fiscal_number"
    `);
    await queryRunner.query('ALTER TABLE "products" DROP COLUMN "maximum_stock"');
  }
}
