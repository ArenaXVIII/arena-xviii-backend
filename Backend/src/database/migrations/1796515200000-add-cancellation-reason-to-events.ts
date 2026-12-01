import { MigrationInterface, QueryRunner } from 'typeorm';

// UC09: motivo do cancelamento (RN06).
export class AddCancellationReasonToEvents1796515200000
  implements MigrationInterface
{
  name = 'AddCancellationReasonToEvents1796515200000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "events" ADD COLUMN "cancellationReason" text CHECK ("cancellationReason" IN ('budget', 'venue', 'insufficient_sales', 'supplier'))`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "events" DROP COLUMN "cancellationReason"',
    );
  }
}
