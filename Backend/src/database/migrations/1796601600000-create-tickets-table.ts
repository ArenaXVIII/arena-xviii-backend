import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTicketsTable1796601600000 implements MigrationInterface {
  name = 'CreateTicketsTable1796601600000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "tickets" (
        "ticketId" uuid NOT NULL,
        "eventId" uuid NOT NULL,
        "name" text NOT NULL,
        "email" text NOT NULL,
        "status" text NOT NULL,
        "paymentAmount" double precision,
        "createdAt" TIMESTAMPTZ NOT NULL,
        "updatedAt" TIMESTAMPTZ NOT NULL,
        CONSTRAINT "PK_tickets_ticketId" PRIMARY KEY ("ticketId"),
        CONSTRAINT "FK_tickets_eventId" FOREIGN KEY ("eventId")
          REFERENCES "events"("eventId") ON DELETE CASCADE,
        CONSTRAINT "CHK_tickets_status"
          CHECK ("status" IN ('pending', 'confirmed')),
        CONSTRAINT "CHK_tickets_paymentAmount"
          CHECK ("paymentAmount" IS NULL OR "paymentAmount" >= 0)
      )
    `);
    await queryRunner.query(
      'CREATE INDEX "IDX_tickets_eventId" ON "tickets" ("eventId")',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX "IDX_tickets_eventId"');
    await queryRunner.query('DROP TABLE "tickets"');
  }
}
