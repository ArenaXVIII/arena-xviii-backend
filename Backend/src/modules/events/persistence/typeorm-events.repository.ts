import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository, SelectQueryBuilder } from 'typeorm';
import { PUBLIC_EVENT_STATUSES } from '../../../common/enum/event-status.enum.js';
import { Event } from '../entities/event.entity.js';
import { EventListingDataInconsistencyException } from '../exceptions/event-listing-data-inconsistency.exception.js';
import type {
  EventListingPage,
  EventListingQuery,
  IEventsRepository,
} from '../repositories/events.repository.interface.js';
import { EventMapper } from './event.mapper.js';
import { EventOrmEntity } from './event.orm-entity.js';

@Injectable()
export class TypeOrmEventsRepository implements IEventsRepository {
  constructor(
    @InjectRepository(EventOrmEntity)
    private readonly ormRepository: Repository<EventOrmEntity>,
  ) {}

  async findEventById(eventId: string): Promise<Event | null> {
    const entity = await this.ormRepository.findOne({ where: { eventId } });
    return entity ? EventMapper.toDomain(entity) : null;
  }

  async save(event: Event): Promise<Event> {
    const savedEntity = await this.ormRepository.save(
      EventMapper.toPersistence(event),
    );
    return EventMapper.toDomain(savedEntity);
  }

  async listPublishedEvents(
    query: EventListingQuery,
  ): Promise<EventListingPage> {
    const filteredQuery = this.createPublishedEventsQuery(query);
    const inconsistentCount = await filteredQuery
      .clone()
      .andWhere('(event.date IS NULL OR event.location IS NULL)')
      .getCount();

    if (inconsistentCount > 0) {
      throw new EventListingDataInconsistencyException();
    }

    const [entities, total] = await filteredQuery
      .orderBy('event.date', 'ASC')
      .addOrderBy('event.eventId', 'ASC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit)
      .getManyAndCount();

    return {
      items: entities.map((entity) => EventMapper.toDomain(entity)),
      page: query.page,
      limit: query.limit,
      total,
    };
  }

  async findPublishedEventById(eventId: string): Promise<Event | null> {
    const entity = await this.ormRepository.findOne({
      where: {
        eventId,
        status: In([...PUBLIC_EVENT_STATUSES]),
        deletedAt: IsNull(),
      },
    });
    return entity ? EventMapper.toDomain(entity) : null;
  }

  private createPublishedEventsQuery(
    query: EventListingQuery,
  ): SelectQueryBuilder<EventOrmEntity> {
    const filteredQuery = this.ormRepository
      .createQueryBuilder('event')
      .where('event.status IN (:...statuses)', {
        statuses: [...PUBLIC_EVENT_STATUSES],
      })
      .andWhere('event.deletedAt IS NULL');
    const name = query.name?.trim();

    if (name) {
      const pattern = `%${name.replace(/[\\%_]/g, '\\$&')}%`;
      filteredQuery.andWhere(
        "event.name ILIKE :name ESCAPE E'\\\\'",
        { name: pattern },
      );
    }

    return filteredQuery;
  }
}
