import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket } from '../entities/ticket.entity.js';
import type { ITicketsRepository } from '../repositories/tickets.repository.interface.js';
import { TicketMapper } from './ticket.mapper.js';
import { TicketOrmEntity } from './ticket.orm-entity.js';

@Injectable()
export class TypeOrmTicketsRepository implements ITicketsRepository {
  constructor(
    @InjectRepository(TicketOrmEntity)
    private readonly ormRepository: Repository<TicketOrmEntity>,
  ) {}

  async findById(ticketId: string): Promise<Ticket | null> {
    const entity = await this.ormRepository.findOne({ where: { ticketId } });
    return entity ? TicketMapper.toDomain(entity) : null;
  }

  async save(ticket: Ticket): Promise<Ticket> {
    const savedEntity = await this.ormRepository.save(
      TicketMapper.toPersistence(ticket),
    );
    return TicketMapper.toDomain(savedEntity);
  }

  async listByEventId(eventId: string): Promise<Ticket[]> {
    const entities = await this.ormRepository.find({
      where: { eventId },
      order: { createdAt: 'ASC', ticketId: 'ASC' },
    });
    return entities.map((entity) => TicketMapper.toDomain(entity));
  }
}
