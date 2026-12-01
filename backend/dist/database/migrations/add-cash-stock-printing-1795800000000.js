export class AddCashStockPrinting1795800000000 {
    name = 'AddCashStockPrinting1795800000000';
    async up(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "products"
      ADD COLUMN "average_cost" numeric(14,2)
    `);
        await queryRunner.query(`
      ALTER TABLE "sale_items"
      ADD COLUMN "unit_cost" numeric(14,2)
    `);
        await queryRunner.query(`
      CREATE TABLE "printing_rates" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "service_type" varchar(100) NOT NULL,
        "paper_format" varchar(40) NOT NULL,
        "color_mode" varchar(20) NOT NULL CHECK ("color_mode" IN ('COLOR', 'BW')),
        "price_per_page" numeric(14,2) NOT NULL CHECK ("price_per_page" > 0),
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "printing_rates_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "printing_rate_definition_unique" UNIQUE ("service_type", "paper_format", "color_mode")
      )
    `);
        await queryRunner.query(`
      ALTER TABLE "printing_jobs"
      ADD COLUMN "rate_id" uuid,
      ADD COLUMN "page_count" integer NOT NULL DEFAULT 1 CHECK ("page_count" > 0),
      ADD COLUMN "copies" integer NOT NULL DEFAULT 1 CHECK ("copies" > 0),
      ADD COLUMN "payment_method" varchar(30) NOT NULL DEFAULT 'CASH',
      ADD COLUMN "payment_status" varchar(20) NOT NULL DEFAULT 'PAID'
        CHECK ("payment_status" IN ('PAID', 'PENDING')),
      ADD CONSTRAINT "printing_jobs_rate_fk"
        FOREIGN KEY ("rate_id") REFERENCES "printing_rates"("id") ON DELETE SET NULL
    `);
        await queryRunner.query(`
      ALTER TABLE "sales" DROP CONSTRAINT IF EXISTS "sales_status_check"
    `);
        await queryRunner.query(`
      ALTER TABLE "sales"
      ADD CONSTRAINT "sales_status_check"
      CHECK ("status" IN ('PAID', 'PENDING', 'REFUNDED'))
    `);
        await queryRunner.query(`
      CREATE TABLE "sale_refunds" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "sale_id" uuid NOT NULL,
        "amount" numeric(16,2) NOT NULL CHECK ("amount" > 0),
        "payment_method" varchar(30) NOT NULL,
        "reason" text NOT NULL,
        "refunded_by_id" uuid NOT NULL,
        "refunded_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "sale_refunds_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "sale_refunds_sale_unique" UNIQUE ("sale_id"),
        CONSTRAINT "sale_refunds_sale_fk" FOREIGN KEY ("sale_id") REFERENCES "sales"("id") ON DELETE RESTRICT,
        CONSTRAINT "sale_refunds_user_fk" FOREIGN KEY ("refunded_by_id") REFERENCES "users"("id") ON DELETE RESTRICT
      )
    `);
        await queryRunner.query(`
      CREATE TABLE "printing_job_refunds" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "printing_job_id" uuid NOT NULL,
        "amount" numeric(16,2) NOT NULL CHECK ("amount" > 0),
        "payment_method" varchar(30) NOT NULL,
        "reason" text NOT NULL,
        "refunded_by_id" uuid NOT NULL,
        "refunded_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "printing_job_refunds_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "printing_job_refunds_job_unique" UNIQUE ("printing_job_id"),
        CONSTRAINT "printing_job_refunds_job_fk" FOREIGN KEY ("printing_job_id") REFERENCES "printing_jobs"("id") ON DELETE RESTRICT,
        CONSTRAINT "printing_job_refunds_user_fk" FOREIGN KEY ("refunded_by_id") REFERENCES "users"("id") ON DELETE RESTRICT
      )
    `);
        await queryRunner.query(`
      ALTER TABLE "printing_jobs" DROP CONSTRAINT "printing_jobs_status_check"
    `);
        await queryRunner.query(`
      ALTER TABLE "printing_jobs"
      ADD CONSTRAINT "printing_jobs_status_check"
      CHECK ("status" IN ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'DELIVERED', 'CANCELLED', 'REFUNDED'))
    `);
        await queryRunner.query(`
      CREATE TABLE "cash_sessions" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "opened_by_id" uuid NOT NULL,
        "opening_balance" numeric(16,2) NOT NULL CHECK ("opening_balance" >= 0),
        "opened_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "closed_by_id" uuid,
        "closed_at" TIMESTAMPTZ,
        "expected_balance" numeric(16,2),
        "counted_balance" numeric(16,2),
        "difference" numeric(16,2),
        CONSTRAINT "cash_sessions_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "cash_sessions_opened_by_fk" FOREIGN KEY ("opened_by_id") REFERENCES "users"("id") ON DELETE RESTRICT,
        CONSTRAINT "cash_sessions_closed_by_fk" FOREIGN KEY ("closed_by_id") REFERENCES "users"("id") ON DELETE RESTRICT
      )
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "cash_sessions_one_open_unique"
      ON "cash_sessions" ((true))
      WHERE "closed_at" IS NULL
    `);
        await queryRunner.query(`
      CREATE TABLE "cash_movements" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "session_id" uuid NOT NULL,
        "type" varchar(20) NOT NULL CHECK ("type" IN ('SALE', 'PRINTING', 'REFUND', 'ADJUSTMENT')),
        "direction" varchar(3) NOT NULL CHECK ("direction" IN ('IN', 'OUT')),
        "amount" numeric(16,2) NOT NULL CHECK ("amount" > 0),
        "reference" varchar(80),
        "reason" text,
        "created_by_id" uuid NOT NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "cash_movements_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "cash_movements_session_fk" FOREIGN KEY ("session_id") REFERENCES "cash_sessions"("id") ON DELETE RESTRICT,
        CONSTRAINT "cash_movements_user_fk" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT
      )
    `);
        await queryRunner.query(`
      CREATE INDEX "cash_movements_session_created_idx"
      ON "cash_movements" ("session_id", "created_at")
    `);
        await queryRunner.query(`
      CREATE TABLE "stock_movements" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "product_id" uuid NOT NULL,
        "type" varchar(20) NOT NULL CHECK ("type" IN ('SALE', 'REFUND', 'RECEIPT', 'ADJUSTMENT')),
        "quantity_change" integer NOT NULL CHECK ("quantity_change" <> 0),
        "stock_before" integer NOT NULL CHECK ("stock_before" >= 0),
        "stock_after" integer NOT NULL CHECK ("stock_after" >= 0),
        "unit_cost" numeric(14,2),
        "reference" varchar(80),
        "reason" text,
        "created_by_id" uuid NOT NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "stock_movements_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "stock_movements_product_fk" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT,
        CONSTRAINT "stock_movements_user_fk" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT
      )
    `);
        await queryRunner.query(`
      CREATE INDEX "stock_movements_product_created_idx"
      ON "stock_movements" ("product_id", "created_at")
    `);
        await queryRunner.query(`
      CREATE TABLE "activity_logs" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "actor_id" uuid NOT NULL,
        "method" varchar(10) NOT NULL,
        "route" varchar(255) NOT NULL,
        "status_code" integer NOT NULL,
        "entity_id" uuid,
        "details" jsonb NOT NULL DEFAULT '{}'::jsonb,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "activity_logs_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "activity_logs_actor_fk" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE RESTRICT
      )
    `);
        await queryRunner.query(`
      CREATE INDEX "activity_logs_created_at_idx"
      ON "activity_logs" ("created_at")
    `);
    }
    async down(queryRunner) {
        await queryRunner.query('DROP INDEX "activity_logs_created_at_idx"');
        await queryRunner.query('DROP TABLE "activity_logs"');
        await queryRunner.query('DROP TABLE "stock_movements"');
        await queryRunner.query('DROP TABLE "cash_movements"');
        await queryRunner.query('DROP INDEX "cash_sessions_one_open_unique"');
        await queryRunner.query('DROP TABLE "cash_sessions"');
        await queryRunner.query('DROP TABLE "printing_job_refunds"');
        await queryRunner.query(`
      ALTER TABLE "printing_jobs" DROP CONSTRAINT "printing_jobs_status_check"
    `);
        await queryRunner.query(`
      ALTER TABLE "printing_jobs"
      ADD CONSTRAINT "printing_jobs_status_check"
      CHECK ("status" IN ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'DELIVERED', 'CANCELLED'))
    `);
        await queryRunner.query('DROP TABLE "sale_refunds"');
        await queryRunner.query(`
      ALTER TABLE "sales" DROP CONSTRAINT "sales_status_check"
    `);
        await queryRunner.query(`
      ALTER TABLE "sales"
      ADD CONSTRAINT "sales_status_check" CHECK ("status" IN ('PAID', 'PENDING'))
    `);
        await queryRunner.query(`
      ALTER TABLE "printing_jobs"
      DROP CONSTRAINT "printing_jobs_rate_fk",
      DROP COLUMN "payment_status",
      DROP COLUMN "payment_method",
      DROP COLUMN "copies",
      DROP COLUMN "page_count",
      DROP COLUMN "rate_id"
    `);
        await queryRunner.query('DROP TABLE "printing_rates"');
        await queryRunner.query('ALTER TABLE "sale_items" DROP COLUMN "unit_cost"');
        await queryRunner.query('ALTER TABLE "products" DROP COLUMN "average_cost"');
    }
}
//# sourceMappingURL=add-cash-stock-printing-1795800000000.js.map