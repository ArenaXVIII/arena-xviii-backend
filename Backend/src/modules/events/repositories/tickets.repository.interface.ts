import { Ticket } from '../entities/ticket.entity.js';

export const TICKETS_REPOSITORY = 'TICKETS_REPOSITORY';

export interface ITicketsRepository {
  findById(ticketId: string): Promise<Ticket | null>;
  save(ticket: Ticket): Promise<Ticket>;
  listByEventId(eventId: string): Promise<Ticket[]>;
}
