import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddFinancialClosingToEvents1796774400000
  implements MigrationInterface
{
  name = 'AddFinancialClosingToEvents1796774400000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "events"
        ADD COLUMN "ticketRevenue" double precision,
        ADD COLUMN "expensesTotal" double precision,
        ADD COLUMN "financialResult" double precision,
        ADD CONSTRAINT "CHK_events_ticketRevenue"
          CHECK ("ticketRevenue" IS NULL OR "ticketRevenue" >= 0),
        ADD CONSTRAINT "CHK_events_expensesTotal"
          CHECK ("expensesTotal" IS NULL OR "expensesTotal" >= 0)
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "events"
        DROP CONSTRAINT "CHK_events_expensesTotal",
        DROP CONSTRAINT "CHK_events_ticketRevenue",
        DROP COLUMN "financialResult",
        DROP COLUMN "expensesTotal",
        DROP COLUMN "ticketRevenue"
    `);
  }
}
