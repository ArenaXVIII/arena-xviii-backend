import { Injectable } from '@nestjs/common';
import { Ticket } from '../entities/ticket.entity.js';
import type { ITicketsRepository } from './tickets.repository.interface.js';

@Injectable()
export class InMemoryTicketsRepository implements ITicketsRepository {
  private readonly tickets = new Map<string, Ticket>();

  findById(ticketId: string): Promise<Ticket | null> {
    const ticket = this.tickets.get(ticketId);
    return Promise.resolve(ticket ? this.clone(ticket) : null);
  }

  save(ticket: Ticket): Promise<Ticket> {
    const saved = this.clone(ticket);
    this.tickets.set(saved.ticketId, saved);
    return Promise.resolve(this.clone(saved));
  }

  async listByEventId(eventId: string): Promise<Ticket[]> {
    return [...this.tickets.values()]
      .filter((ticket) => ticket.eventId === eventId)
      .sort((left, right) => {
        const createdDifference =
          left.createdAt.getTime() - right.createdAt.getTime();
        if (createdDifference !== 0) return createdDifference;
        return left.ticketId.localeCompare(right.ticketId);
      })
      .map((ticket) => this.clone(ticket));
  }

  private clone(ticket: Ticket): Ticket {
    return new Ticket(
      ticket.ticketId,
      ticket.eventId,
      ticket.name,
      ticket.email,
      ticket.getStatus(),
      ticket.paymentAmount,
      ticket.createdAt,
      ticket.getUpdatedAt(),
    );
  }
}
