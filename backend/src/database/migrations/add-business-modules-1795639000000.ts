import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBusinessModules1795639000000 implements MigrationInterface {
  name = 'AddBusinessModules1795639000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "products" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "sku" varchar(60) NOT NULL,
        "name" varchar(160) NOT NULL,
        "category" varchar(80),
        "description" text,
        "unit_price" numeric(14,2) NOT NULL CHECK ("unit_price" >= 0),
        "stock_quantity" integer NOT NULL DEFAULT 0 CHECK ("stock_quantity" >= 0),
        "minimum_stock" integer NOT NULL DEFAULT 0 CHECK ("minimum_stock" >= 0),
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "products_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "products_sku_unique" UNIQUE ("sku")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "suppliers" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" varchar(160) NOT NULL,
        "email" varchar(254),
        "phone" varchar(40),
        "address" text,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "suppliers_pkey" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "supplier_catalog_items" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "supplier_id" uuid NOT NULL,
        "product_id" uuid NOT NULL,
        "unit_price" numeric(14,2) NOT NULL CHECK ("unit_price" > 0),
        "available_quantity" integer CHECK ("available_quantity" >= 0),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "supplier_catalog_items_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "supplier_catalog_item_unique" UNIQUE ("supplier_id", "product_id"),
        CONSTRAINT "supplier_catalog_supplier_fk" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("id") ON DELETE CASCADE,
        CONSTRAINT "supplier_catalog_product_fk" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "sales" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "reference" varchar(40) NOT NULL,
        "employee_id" uuid NOT NULL,
        "customer_name" varchar(160),
        "payment_method" varchar(30) NOT NULL CHECK ("payment_method" IN ('CASH', 'MOBILE_MONEY', 'BANK_TRANSFER', 'CREDIT')),
        "status" varchar(20) NOT NULL CHECK ("status" IN ('PAID', 'PENDING')),
        "total" numeric(16,2) NOT NULL CHECK ("total" >= 0),
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "sales_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "sales_reference_unique" UNIQUE ("reference"),
        CONSTRAINT "sales_employee_fk" FOREIGN KEY ("employee_id") REFERENCES "users"("id") ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "sale_items" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "sale_id" uuid NOT NULL,
        "product_id" uuid NOT NULL,
        "product_name" varchar(160) NOT NULL,
        "quantity" integer NOT NULL CHECK ("quantity" > 0),
        "unit_price" numeric(14,2) NOT NULL CHECK ("unit_price" >= 0),
        "subtotal" numeric(16,2) NOT NULL CHECK ("subtotal" >= 0),
        CONSTRAINT "sale_items_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "sale_items_sale_fk" FOREIGN KEY ("sale_id") REFERENCES "sales"("id") ON DELETE CASCADE,
        CONSTRAINT "sale_items_product_fk" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "printing_jobs" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "reference" varchar(40) NOT NULL,
        "title" varchar(160) NOT NULL,
        "description" text,
        "customer_name" varchar(160),
        "employee_id" uuid NOT NULL,
        "price" numeric(14,2) NOT NULL CHECK ("price" >= 0),
        "status" varchar(20) NOT NULL DEFAULT 'PENDING' CHECK ("status" IN ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'DELIVERED', 'CANCELLED')),
        "due_date" date,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "printing_jobs_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "printing_jobs_reference_unique" UNIQUE ("reference"),
        CONSTRAINT "printing_jobs_employee_fk" FOREIGN KEY ("employee_id") REFERENCES "users"("id") ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "purchase_orders" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "reference" varchar(40) NOT NULL,
        "supplier_id" uuid NOT NULL,
        "created_by_id" uuid NOT NULL,
        "status" varchar(20) NOT NULL DEFAULT 'SUBMITTED' CHECK ("status" IN ('SUBMITTED', 'CONFIRMED', 'RECEIVED', 'CANCELLED')),
        "total" numeric(16,2) NOT NULL CHECK ("total" >= 0),
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "purchase_orders_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "purchase_orders_reference_unique" UNIQUE ("reference"),
        CONSTRAINT "purchase_orders_supplier_fk" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("id") ON DELETE RESTRICT,
        CONSTRAINT "purchase_orders_created_by_fk" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "purchase_order_items" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "purchase_order_id" uuid NOT NULL,
        "catalog_item_id" uuid NOT NULL,
        "product_id" uuid NOT NULL,
        "product_name" varchar(160) NOT NULL,
        "quantity" integer NOT NULL CHECK ("quantity" > 0),
        "unit_price" numeric(14,2) NOT NULL CHECK ("unit_price" >= 0),
        "subtotal" numeric(16,2) NOT NULL CHECK ("subtotal" >= 0),
        CONSTRAINT "purchase_order_items_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "purchase_order_items_order_fk" FOREIGN KEY ("purchase_order_id") REFERENCES "purchase_orders"("id") ON DELETE CASCADE,
        CONSTRAINT "purchase_order_items_catalog_fk" FOREIGN KEY ("catalog_item_id") REFERENCES "supplier_catalog_items"("id") ON DELETE RESTRICT,
        CONSTRAINT "purchase_order_items_product_fk" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(
      'CREATE INDEX "sales_employee_created_idx" ON "sales" ("employee_id", "created_at")',
    );
    await queryRunner.query(
      'CREATE INDEX "printing_jobs_employee_created_idx" ON "printing_jobs" ("employee_id", "created_at")',
    );
    await queryRunner.query(
      'CREATE INDEX "purchase_orders_created_at_idx" ON "purchase_orders" ("created_at")',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "purchase_order_items"');
    await queryRunner.query('DROP TABLE "purchase_orders"');
    await queryRunner.query('DROP TABLE "printing_jobs"');
    await queryRunner.query('DROP TABLE "sale_items"');
    await queryRunner.query('DROP TABLE "sales"');
    await queryRunner.query('DROP TABLE "supplier_catalog_items"');
    await queryRunner.query('DROP TABLE "suppliers"');
    await queryRunner.query('DROP TABLE "products"');
  }
}
