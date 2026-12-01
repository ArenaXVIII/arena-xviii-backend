import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { EventListingDataInconsistencyException } from '../exceptions/event-listing-data-inconsistency.exception.js';
import { Event } from '../entities/event.entity.js';
import { InMemoryEventsRepository } from './in-memory-events.repository.js';

const makeEvent = (overrides: {
  eventId: string;
  name?: string;
  status?: EventStatus;
  date?: Date | null;
  location?: string | null;
  deletedAt?: Date | null;
}): Event =>
  new Event(
    overrides.eventId,
    overrides.name ?? 'Arena XVIII',
    overrides.status ?? EventStatus.PUBLISHED,
    overrides.date === undefined
      ? new Date('2026-11-24T18:00:00.000Z')
      : overrides.date,
    overrides.location === undefined ? 'UTFPR Medianeira' : overrides.location,
    null,
    [],
    [],
    new Date('2026-01-01T00:00:00.000Z'),
    new Date('2026-01-01T00:00:00.000Z'),
    overrides.deletedAt ?? null,
  );

describe('InMemoryEventsRepository listing', () => {
  it('filters published non-deleted events, includes past events, and orders ties by eventId', async () => {
    const repository = new InMemoryEventsRepository();
    const past = makeEvent({
      eventId: '00000000-0000-4000-8000-000000000003',
      date: new Date('2025-11-24T18:00:00.000Z'),
    });
    const tiedFirst = makeEvent({
      eventId: '00000000-0000-4000-8000-000000000001',
    });
    const tiedSecond = makeEvent({
      eventId: '00000000-0000-4000-8000-000000000002',
    });
    const planned = makeEvent({
      eventId: '00000000-0000-4000-8000-000000000004',
      status: EventStatus.PLANNED,
    });
    const inOrganization = makeEvent({
      eventId: '00000000-0000-4000-8000-000000000006',
      status: EventStatus.IN_ORGANIZATION,
    });
    const deleted = makeEvent({
      eventId: '00000000-0000-4000-8000-000000000005',
      deletedAt: new Date('2026-11-23T00:00:00.000Z'),
    });

    [past, tiedFirst, tiedSecond, planned, deleted, inOrganization].forEach(
      (event) => repository.seed(event),
    );

    const result = await repository.listPublishedEvents({
      page: 1,
      limit: 20,
    });

    // Decisao de 2026-12-01: in_organization tambem e publico (vendas abertas).
    expect(result.total).toBe(4);
    expect(result.items.map(({ eventId }) => eventId)).toEqual([
      past.eventId,
      tiedFirst.eventId,
      tiedSecond.eventId,
      inOrganization.eventId,
    ]);
  });

  it('applies a trimmed, case-insensitive substring filter before pagination', async () => {
    const repository = new InMemoryEventsRepository();
    repository.seed(
      makeEvent({
        eventId: '00000000-0000-4000-8000-000000000011',
        name: 'Festival ARENA XVIII',
      }),
    );
    repository.seed(
      makeEvent({
        eventId: '00000000-0000-4000-8000-000000000012',
        name: 'Outro evento',
      }),
    );

    const result = await repository.listPublishedEvents({
      page: 1,
      limit: 20,
      name: '  arena  ',
    });

    expect(result.total).toBe(1);
    expect(result.items.map(({ name }) => name)).toEqual([
      'Festival ARENA XVIII',
    ]);
  });

  it.each([
    ['date', { date: null }],
    ['location', { location: null }],
  ] as const)(
    'rejects eligible data with null %s even when it falls outside the page',
    async (_field, invalidField) => {
      const repository = new InMemoryEventsRepository();
      repository.seed(
        makeEvent({
          eventId: '00000000-0000-4000-8000-000000000021',
          date: new Date('2025-01-01T00:00:00.000Z'),
        }),
      );
      repository.seed(
        makeEvent({
          eventId: '00000000-0000-4000-8000-000000000022',
          ...invalidField,
        }),
      );

      await expect(
        repository.listPublishedEvents({ page: 1, limit: 1 }),
      ).rejects.toBeInstanceOf(EventListingDataInconsistencyException);
    },
  );
});
