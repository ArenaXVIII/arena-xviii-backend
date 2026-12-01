import { Injectable } from '@nestjs/common';
import {
  EventStatus,
  PUBLIC_EVENT_STATUSES,
} from '../../../common/enum/event-status.enum.js';
import { Event } from '../entities/event.entity.js';
import { EventListingDataInconsistencyException } from '../exceptions/event-listing-data-inconsistency.exception.js';
import type {
  EventListingQuery,
  IEventsRepository,
} from './events.repository.interface.js';
import type { EventListingPage } from './events.repository.interface.js';

@Injectable()
export class InMemoryEventsRepository implements IEventsRepository {
  private readonly events = new Map<string, Event>();

  constructor() {
    this.seed(
      new Event(
        '1',
        'Interatléticas 2026',
        EventStatus.PLANNED,
        new Date('2026-11-20'),
        'Ginásio UTFPR Medianeira',
        5000,
        ['associado-1'],
        ['Torneio de futsal'],
      ),
    );
  }

  findEventById(eventId: string): Promise<Event | null> {
    const event = this.events.get(eventId);
    return Promise.resolve(event ? this.clone(event) : null);
  }

  save(event: Event): Promise<Event> {
    const savedEvent = this.clone(event);
    this.events.set(savedEvent.eventId, savedEvent);
    return Promise.resolve(this.clone(savedEvent));
  }

  async listPublishedEvents(
    query: EventListingQuery,
  ): Promise<EventListingPage> {
    const normalizedName = query.name?.trim().toLowerCase();
    const eligible = [...this.events.values()].filter((event) => {
      if (
        !PUBLIC_EVENT_STATUSES.includes(event.getStatus()) ||
        event.deletedAt !== null
      ) {
        return false;
      }

      return (
        !normalizedName ||
        event.name.toLowerCase().includes(normalizedName)
      );
    });

    if (eligible.some((event) => event.date === null || event.location === null)) {
      throw new EventListingDataInconsistencyException();
    }

    eligible.sort((left, right) => {
      const dateDifference = left.date!.getTime() - right.date!.getTime();
      if (dateDifference !== 0) {
        return dateDifference;
      }
      if (left.eventId < right.eventId) {
        return -1;
      }
      if (left.eventId > right.eventId) {
        return 1;
      }
      return 0;
    });

    const offset = (query.page - 1) * query.limit;
    return {
      items: eligible.slice(offset, offset + query.limit).map((event) =>
        this.clone(event),
      ),
      page: query.page,
      limit: query.limit,
      total: eligible.length,
    };
  }

  findPublishedEventById(eventId: string): Promise<Event | null> {
    const event = this.events.get(eventId);
    if (
      !event ||
      !PUBLIC_EVENT_STATUSES.includes(event.getStatus()) ||
      event.deletedAt !== null
    ) {
      return Promise.resolve(null);
    }

    return Promise.resolve(this.clone(event));
  }

  seed(event: Event): void {
    this.events.set(event.eventId, this.clone(event));
  }

  private clone(event: Event): Event {
    return new Event(
      event.eventId,
      event.name,
      event.getStatus(),
      event.date,
      event.location,
      event.budget,
      [...event.responsibles],
      [...event.activities],
      event.createdAt,
      event.getUpdatedAt(),
      event.deletedAt,
      event.ticketPrice,
      event.salesDeadline,
      event.rescheduleReason,
      event.cancellationReason,
      event.ticketRevenue,
      event.expensesTotal,
      event.financialResult,
    );
  }
}
