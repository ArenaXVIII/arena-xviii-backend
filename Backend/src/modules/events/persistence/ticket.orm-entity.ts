import { Column, Entity, PrimaryColumn } from 'typeorm';
import { TicketStatus } from '../../../common/enum/ticket-status.enum.js';

@Entity({ name: 'tickets' })
export class TicketOrmEntity {
  @PrimaryColumn({ type: 'uuid', name: 'ticketId' })
  ticketId!: string;

  @Column({ type: 'uuid', name: 'eventId' })
  eventId!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'text' })
  email!: string;

  @Column({ type: 'text' })
  status!: TicketStatus;

  @Column({ type: 'double precision', nullable: true, name: 'paymentAmount' })
  paymentAmount!: number | null;

  @Column({ type: 'timestamptz', name: 'createdAt' })
  createdAt!: Date;

  @Column({ type: 'timestamptz', name: 'updatedAt' })
  updatedAt!: Date;
}
