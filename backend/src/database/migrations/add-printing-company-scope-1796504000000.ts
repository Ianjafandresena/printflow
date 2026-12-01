import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPrintingCompanyScope1796504000000
  implements MigrationInterface
{
  name = 'AddPrintingCompanyScope1796504000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "printing_rates"
      DROP CONSTRAINT "printing_rate_definition_unique",
      ADD COLUMN "company_id" uuid,
      ADD CONSTRAINT "printing_rates_company_id_fkey"
        FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "printing_rates_company_id_id_unique"
        UNIQUE ("company_id", "id")
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "printing_rates_company_definition_unique"
      ON "printing_rates" ("company_id", "service_type", "paper_format", "color_mode")
      WHERE "company_id" IS NOT NULL
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "printing_rates_legacy_definition_unique"
      ON "printing_rates" ("service_type", "paper_format", "color_mode")
      WHERE "company_id" IS NULL
    `);
    await queryRunner.query(`
      CREATE INDEX "printing_rates_company_id_idx"
      ON "printing_rates" ("company_id", "is_active")
    `);

    await queryRunner.query(
      'ALTER TABLE "printing_jobs" DROP CONSTRAINT "printing_jobs_reference_unique"',
    );
    await queryRunner.query(
      'DROP INDEX "printing_jobs_idempotency_key_unique"',
    );
    await queryRunner.query(`
      ALTER TABLE "printing_jobs"
      ADD COLUMN "company_id" uuid,
      ADD COLUMN "employee_membership_id" uuid,
      ADD CONSTRAINT "printing_jobs_company_id_fkey"
        FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "printing_jobs_company_id_id_unique"
        UNIQUE ("company_id", "id"),
      ADD CONSTRAINT "printing_jobs_company_employee_fk"
        FOREIGN KEY ("company_id", "employee_membership_id", "employee_id")
        REFERENCES "company_memberships" ("company_id", "id", "user_id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "printing_jobs_company_rate_fk"
        FOREIGN KEY ("company_id", "rate_id")
        REFERENCES "printing_rates" ("company_id", "id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "printing_jobs_company_employee_required_check"
        CHECK ("company_id" IS NULL OR "employee_membership_id" IS NOT NULL),
      ADD CONSTRAINT "printing_jobs_company_rate_required_check"
        CHECK ("company_id" IS NULL OR "rate_id" IS NOT NULL)
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "printing_jobs_company_reference_unique"
      ON "printing_jobs" ("company_id", "reference")
      WHERE "company_id" IS NOT NULL
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "printing_jobs_legacy_reference_unique"
      ON "printing_jobs" ("reference")
      WHERE "company_id" IS NULL
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "printing_jobs_company_idempotency_key_unique"
      ON "printing_jobs" ("company_id", "idempotency_key")
      WHERE "company_id" IS NOT NULL AND "idempotency_key" IS NOT NULL
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "printing_jobs_legacy_idempotency_key_unique"
      ON "printing_jobs" ("idempotency_key")
      WHERE "company_id" IS NULL AND "idempotency_key" IS NOT NULL
    `);
    await queryRunner.query(`
      CREATE INDEX "printing_jobs_company_created_idx"
      ON "printing_jobs" ("company_id", "created_at")
    `);

    await queryRunner.query(
      'ALTER TABLE "printing_job_refunds" DROP CONSTRAINT "printing_job_refunds_job_unique"',
    );
    await queryRunner.query(`
      ALTER TABLE "printing_job_refunds"
      ADD COLUMN "company_id" uuid,
      ADD COLUMN "refunded_by_membership_id" uuid,
      ADD CONSTRAINT "printing_job_refunds_company_id_fkey"
        FOREIGN KEY ("company_id") REFERENCES "companies" ("id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "printing_job_refunds_company_job_fk"
        FOREIGN KEY ("company_id", "printing_job_id")
        REFERENCES "printing_jobs" ("company_id", "id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "printing_job_refunds_company_actor_fk"
        FOREIGN KEY ("company_id", "refunded_by_membership_id", "refunded_by_id")
        REFERENCES "company_memberships" ("company_id", "id", "user_id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "printing_job_refunds_company_actor_required_check"
        CHECK ("company_id" IS NULL OR "refunded_by_membership_id" IS NOT NULL)
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "printing_job_refunds_company_job_unique"
      ON "printing_job_refunds" ("company_id", "printing_job_id")
      WHERE "company_id" IS NOT NULL
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "printing_job_refunds_legacy_job_unique"
      ON "printing_job_refunds" ("printing_job_id")
      WHERE "company_id" IS NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "cash_movements"
      ADD COLUMN "source_printing_job_id" uuid,
      ADD CONSTRAINT "cash_movements_source_printing_job_fk"
        FOREIGN KEY ("source_printing_job_id")
        REFERENCES "printing_jobs" ("id") ON DELETE RESTRICT,
      ADD CONSTRAINT "cash_movements_company_printing_job_fk"
        FOREIGN KEY ("company_id", "source_printing_job_id")
        REFERENCES "printing_jobs" ("company_id", "id")
        ON DELETE RESTRICT,
      ADD CONSTRAINT "cash_movements_company_printing_job_required_check"
        CHECK (
          "company_id" IS NULL OR "type" <> 'PRINTING'
          OR "source_printing_job_id" IS NOT NULL
        ),
      DROP CONSTRAINT "cash_movements_company_sale_required_check",
      ADD CONSTRAINT "cash_movements_company_sale_required_check"
        CHECK (
          "company_id" IS NULL OR "type" NOT IN ('SALE', 'REFUND')
          OR "source_sale_id" IS NOT NULL
          OR ("type" = 'REFUND' AND "source_printing_job_id" IS NOT NULL)
        )
    `);
    await queryRunner.query(`
      CREATE INDEX "cash_movements_company_printing_job_idx"
      ON "cash_movements" ("company_id", "source_printing_job_id")
      WHERE "source_printing_job_id" IS NOT NULL
    `);
    await queryRunner.query(`
      CREATE FUNCTION "enforce_cash_printing_company_scope"()
      RETURNS trigger LANGUAGE plpgsql AS $$
      DECLARE printing_company uuid;
      BEGIN
        IF NEW."source_printing_job_id" IS NOT NULL THEN
          SELECT "company_id" INTO printing_company
          FROM "printing_jobs" WHERE "id" = NEW."source_printing_job_id";
          IF NEW."company_id" IS DISTINCT FROM printing_company THEN
            RAISE EXCEPTION 'Cash movement and printing job company must match'
              USING ERRCODE = '23514';
          END IF;
        END IF;
        RETURN NEW;
      END;
      $$
    `);
    await queryRunner.query(`
      CREATE TRIGGER "cash_movements_printing_company_scope_trigger"
      BEFORE INSERT OR UPDATE OF "company_id", "source_printing_job_id"
      ON "cash_movements"
      FOR EACH ROW EXECUTE FUNCTION "enforce_cash_printing_company_scope"()
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    const [scopedRows] = await queryRunner.query(`
      SELECT
        (SELECT count(*) FROM "printing_rates" WHERE "company_id" IS NOT NULL) +
        (SELECT count(*) FROM "printing_jobs" WHERE "company_id" IS NOT NULL) +
        (SELECT count(*) FROM "printing_job_refunds" WHERE "company_id" IS NOT NULL) +
        (SELECT count(*) FROM "cash_movements" WHERE "source_printing_job_id" IS NOT NULL)
        AS count
    `);
    if (Number(scopedRows.count) > 0) {
      throw new Error(
        'Cannot roll back printing company scope while scoped printing data or linked cash movements exist.',
      );
    }

    await queryRunner.query(
      'DROP TRIGGER "cash_movements_printing_company_scope_trigger" ON "cash_movements"',
    );
    await queryRunner.query(
      'DROP FUNCTION "enforce_cash_printing_company_scope"()',
    );
    await queryRunner.query(
      'DROP INDEX "cash_movements_company_printing_job_idx"',
    );
    await queryRunner.query(`
      ALTER TABLE "cash_movements"
      DROP CONSTRAINT "cash_movements_company_sale_required_check",
      ADD CONSTRAINT "cash_movements_company_sale_required_check"
        CHECK (
          "company_id" IS NULL OR "type" NOT IN ('SALE', 'REFUND')
          OR "source_sale_id" IS NOT NULL
        )
    `);
    await queryRunner.query(`
      ALTER TABLE "cash_movements"
      DROP CONSTRAINT "cash_movements_company_printing_job_required_check",
      DROP CONSTRAINT "cash_movements_company_printing_job_fk",
      DROP CONSTRAINT "cash_movements_source_printing_job_fk",
      DROP COLUMN "source_printing_job_id"
    `);

    await queryRunner.query(
      'DROP INDEX "printing_job_refunds_company_job_unique"',
    );
    await queryRunner.query(
      'DROP INDEX "printing_job_refunds_legacy_job_unique"',
    );
    await queryRunner.query(`
      ALTER TABLE "printing_job_refunds"
      DROP CONSTRAINT "printing_job_refunds_company_actor_required_check",
      DROP CONSTRAINT "printing_job_refunds_company_actor_fk",
      DROP CONSTRAINT "printing_job_refunds_company_job_fk",
      DROP CONSTRAINT "printing_job_refunds_company_id_fkey",
      DROP COLUMN "refunded_by_membership_id",
      DROP COLUMN "company_id",
      ADD CONSTRAINT "printing_job_refunds_job_unique"
        UNIQUE ("printing_job_id")
    `);

    await queryRunner.query('DROP INDEX "printing_jobs_company_created_idx"');
    await queryRunner.query('DROP INDEX "printing_jobs_company_reference_unique"');
    await queryRunner.query('DROP INDEX "printing_jobs_legacy_reference_unique"');
    await queryRunner.query(
      'DROP INDEX "printing_jobs_company_idempotency_key_unique"',
    );
    await queryRunner.query(
      'DROP INDEX "printing_jobs_legacy_idempotency_key_unique"',
    );
    await queryRunner.query(`
      ALTER TABLE "printing_jobs"
      DROP CONSTRAINT "printing_jobs_company_rate_required_check",
      DROP CONSTRAINT "printing_jobs_company_employee_required_check",
      DROP CONSTRAINT "printing_jobs_company_rate_fk",
      DROP CONSTRAINT "printing_jobs_company_employee_fk",
      DROP CONSTRAINT "printing_jobs_company_id_id_unique",
      DROP CONSTRAINT "printing_jobs_company_id_fkey",
      DROP COLUMN "employee_membership_id",
      DROP COLUMN "company_id",
      ADD CONSTRAINT "printing_jobs_reference_unique"
        UNIQUE ("reference")
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "printing_jobs_idempotency_key_unique"
      ON "printing_jobs" ("idempotency_key")
      WHERE "idempotency_key" IS NOT NULL
    `);

    await queryRunner.query('DROP INDEX "printing_rates_company_id_idx"');
    await queryRunner.query(
      'DROP INDEX "printing_rates_company_definition_unique"',
    );
    await queryRunner.query(
      'DROP INDEX "printing_rates_legacy_definition_unique"',
    );
    await queryRunner.query(`
      ALTER TABLE "printing_rates"
      DROP CONSTRAINT "printing_rates_company_id_id_unique",
      DROP CONSTRAINT "printing_rates_company_id_fkey",
      DROP COLUMN "company_id",
      ADD CONSTRAINT "printing_rate_definition_unique"
        UNIQUE ("service_type", "paper_format", "color_mode")
    `);
  }
}
