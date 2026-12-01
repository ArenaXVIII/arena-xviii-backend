import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateEventTasksTable1796688000000 implements MigrationInterface {
  name = 'CreateEventTasksTable1796688000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "event_tasks" (
        "taskId" uuid NOT NULL,
        "eventId" uuid NOT NULL,
        "description" text NOT NULL,
        "responsible" text,
        "status" text NOT NULL,
        "createdAt" TIMESTAMPTZ NOT NULL,
        "updatedAt" TIMESTAMPTZ NOT NULL,
        CONSTRAINT "PK_event_tasks_taskId" PRIMARY KEY ("taskId"),
        CONSTRAINT "FK_event_tasks_eventId" FOREIGN KEY ("eventId")
          REFERENCES "events"("eventId") ON DELETE CASCADE,
        CONSTRAINT "CHK_event_tasks_status"
          CHECK ("status" IN ('pending', 'done')),
        CONSTRAINT "CHK_event_tasks_description"
          CHECK (length(trim("description")) > 0),
        CONSTRAINT "CHK_event_tasks_responsible"
          CHECK ("responsible" IS NULL OR length(trim("responsible")) > 0)
      )
    `);
    await queryRunner.query(
      'CREATE INDEX "IDX_event_tasks_eventId" ON "event_tasks" ("eventId")',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX "IDX_event_tasks_eventId"');
    await queryRunner.query('DROP TABLE "event_tasks"');
  }
}
