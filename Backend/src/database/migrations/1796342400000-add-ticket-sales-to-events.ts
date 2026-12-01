import { MigrationInterface, QueryRunner } from 'typeorm';

// UC04 (revisao de 2026-12-01): ingresso com preco e prazo de vendas.
export class AddTicketSalesToEvents1796342400000 implements MigrationInterface {
  name = 'AddTicketSalesToEvents1796342400000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "events" ADD COLUMN "ticketPrice" double precision',
    );
    await queryRunner.query(
      'ALTER TABLE "events" ADD COLUMN "salesDeadline" TIMESTAMPTZ',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "events" DROP COLUMN "salesDeadline"');
    await queryRunner.query('ALTER TABLE "events" DROP COLUMN "ticketPrice"');
  }
}
