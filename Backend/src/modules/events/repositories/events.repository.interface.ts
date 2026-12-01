import { Event } from '../entities/event.entity.js';

export const EVENTS_REPOSITORY = 'EVENTS_REPOSITORY';

export interface EventListingQuery {
  page: number;
  limit: number;
  name?: string;
}

export interface EventListingPage {
  items: Event[];
  page: number;
  limit: number;
  total: number;
}

export interface IEventsRepository {
  findEventById(eventId: string): Promise<Event | null>;
  save(event: Event): Promise<Event>;
  listPublishedEvents(query: EventListingQuery): Promise<EventListingPage>;
  findPublishedEventById(eventId: string): Promise<Event | null>;
}
