import { MigrationInterface, QueryRunner } from 'typeorm';

// UC08: motivo da remarcacao (RN03: clima ou local).
export class AddRescheduleReasonToEvents1796428800000
  implements MigrationInterface
{
  name = 'AddRescheduleReasonToEvents1796428800000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "events" ADD COLUMN "rescheduleReason" text CHECK ("rescheduleReason" IN ('weather', 'venue'))`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "events" DROP COLUMN "rescheduleReason"',
    );
  }
}
