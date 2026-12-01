import { Ticket } from '../entities/ticket.entity.js';
import { TicketOrmEntity } from './ticket.orm-entity.js';

export class TicketMapper {
  static toPersistence(ticket: Ticket): TicketOrmEntity {
    const entity = new TicketOrmEntity();

    entity.ticketId = ticket.ticketId;
    entity.eventId = ticket.eventId;
    entity.name = ticket.name;
    entity.email = ticket.email;
    entity.status = ticket.getStatus();
    entity.paymentAmount = ticket.paymentAmount;
    entity.createdAt = ticket.createdAt;
    entity.updatedAt = ticket.getUpdatedAt();

    return entity;
  }

  static toDomain(entity: TicketOrmEntity): Ticket {
    return new Ticket(
      entity.ticketId,
      entity.eventId,
      entity.name,
      entity.email,
      entity.status,
      entity.paymentAmount,
      entity.createdAt,
      entity.updatedAt,
    );
  }
}
