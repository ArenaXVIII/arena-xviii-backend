import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { Event } from '../entities/event.entity.js';
import { InMemoryEventsRepository } from './in-memory-events.repository.js';

describe('InMemoryEventsRepository findPublishedEventById (UC27)', () => {
  const make = (
    eventId: string,
    status: EventStatus,
    deletedAt: Date | null = null,
  ) =>
    new Event(
      eventId,
      `Event ${eventId}`,
      status,
      new Date('2026-11-24T18:00:00.000Z'),
      'UTFPR Medianeira',
      100,
      ['responsible'],
      ['activity'],
      new Date('2026-01-01T00:00:00.000Z'),
      new Date('2026-01-01T00:00:00.000Z'),
      deletedAt,
    );

  it('returns a clone of a published, non-deleted event', async () => {
    const repository = new InMemoryEventsRepository();
    const event = make('published', EventStatus.PUBLISHED);
    repository.seed(event);

    const found = await repository.findPublishedEventById('published');

    expect(found).not.toBeNull();
    expect(found).not.toBe(event);
    expect(found?.eventId).toBe('published');
    expect(found?.getStatus()).toBe(EventStatus.PUBLISHED);
  });

  it('returns in_organization events too (public since 2026-12-01)', async () => {
    const repository = new InMemoryEventsRepository();
    repository.seed(make('selling', EventStatus.IN_ORGANIZATION));

    const found = await repository.findPublishedEventById('selling');

    expect(found?.getStatus()).toBe(EventStatus.IN_ORGANIZATION);
  });

  it('returns null for unknown, deleted or non-published events', async () => {
    const repository = new InMemoryEventsRepository();
    repository.seed(make('deleted', EventStatus.PUBLISHED, new Date()));
    repository.seed(make('planned', EventStatus.PLANNED));
    repository.seed(make('planning', EventStatus.PLANNING));

    await expect(repository.findPublishedEventById('unknown')).resolves.toBeNull();
    await expect(repository.findPublishedEventById('deleted')).resolves.toBeNull();
    await expect(repository.findPublishedEventById('planned')).resolves.toBeNull();
    await expect(repository.findPublishedEventById('planning')).resolves.toBeNull();
  });
});
