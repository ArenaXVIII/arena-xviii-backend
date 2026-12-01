import {
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { AppModule } from '../src/app.module.js';
import { Event } from '../src/modules/events/entities/event.entity.js';
import { InMemoryEventsRepository } from '../src/modules/events/repositories/in-memory-events.repository.js';

const makeEvent = (overrides: {
  eventId: string;
  name?: string;
  date?: Date | null;
  location?: string | null;
  status?: EventStatus;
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

describe('List Events API (e2e)', () => {
  let app: INestApplication<App>;
  let repository: InMemoryEventsRepository;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    await app.init();
    repository = app.get(InMemoryEventsRepository);
  });

  afterEach(async () => {
    await app.close();
  });

  it('is public, includes past published events, and returns only the closed item contract', async () => {
    const past = makeEvent({
      eventId: '00000000-0000-4000-8000-000000000003',
      name: 'Festival Arena XVIII',
      date: new Date('2025-11-24T18:00:00.000Z'),
    });
    const tieFirst = makeEvent({
      eventId: '00000000-0000-4000-8000-000000000001',
    });
    const tieSecond = makeEvent({
      eventId: '00000000-0000-4000-8000-000000000002',
    });
    repository.seed(past);
    repository.seed(tieFirst);
    repository.seed(tieSecond);
    repository.seed(
      makeEvent({
        eventId: '00000000-0000-4000-8000-000000000004',
        status: EventStatus.PLANNED,
      }),
    );
    repository.seed(
      makeEvent({
        eventId: '00000000-0000-4000-8000-000000000005',
        deletedAt: new Date('2026-11-23T00:00:00.000Z'),
      }),
    );
    repository.seed(
      makeEvent({
        eventId: '00000000-0000-4000-8000-000000000006',
        status: EventStatus.IN_ORGANIZATION,
      }),
    );

    await request(app.getHttpServer())
      .get('/events')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({
          items: [
            {
              eventId: past.eventId,
              name: past.name,
              status: EventStatus.PUBLISHED,
              date: past.date?.toISOString(),
              location: past.location,
            },
            {
              eventId: tieFirst.eventId,
              name: tieFirst.name,
              status: EventStatus.PUBLISHED,
              date: tieFirst.date?.toISOString(),
              location: tieFirst.location,
            },
            {
              eventId: tieSecond.eventId,
              name: tieSecond.name,
              status: EventStatus.PUBLISHED,
              date: tieSecond.date?.toISOString(),
              location: tieSecond.location,
            },
            // Decisao de 2026-12-01: in_organization tambem e publico.
            {
              eventId: '00000000-0000-4000-8000-000000000006',
              name: tieSecond.name,
              status: EventStatus.IN_ORGANIZATION,
              date: tieSecond.date?.toISOString(),
              location: tieSecond.location,
            },
          ],
          page: 1,
          limit: 20,
          total: 4,
        });
      });
  });

  it('uses the default page size and accepts the maximum page size', async () => {
    for (let index = 0; index < 21; index += 1) {
      repository.seed(
        makeEvent({
          eventId: `00000000-0000-4000-8000-${index.toString().padStart(12, '0')}`,
          name: `Evento ${index}`,
          date: new Date(
            Date.UTC(2026, 10, 24, 18, 0, index),
          ),
        }),
      );
    }

    await request(app.getHttpServer())
      .get('/events')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toMatchObject({ page: 1, limit: 20, total: 21 });
        expect(body.items).toHaveLength(20);
      });

    await request(app.getHttpServer())
      .get('/events?limit=100')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toMatchObject({ page: 1, limit: 100, total: 21 });
        expect(body.items).toHaveLength(21);
      });
  });

  it.each(['0', '101', '1.5', 'not-a-number'])(
    'rejects invalid limit %s with 400',
    async (limit) => {
      await request(app.getHttpServer())
        .get(`/events?limit=${encodeURIComponent(limit)}`)
        .expect(400);
    },
  );

  it.each(['0', '-1', '1.5', 'not-a-number'])(
    'rejects invalid page %s with 400',
    async (page) => {
      await request(app.getHttpServer())
        .get(`/events?page=${encodeURIComponent(page)}`)
        .expect(400);
    },
  );

  it('applies a trimmed, case-insensitive partial name filter', async () => {
    repository.seed(
      makeEvent({
        eventId: '00000000-0000-4000-8000-000000000031',
        name: 'Festival ARENA XVIII',
      }),
    );
    repository.seed(
      makeEvent({
        eventId: '00000000-0000-4000-8000-000000000032',
        name: 'Outro evento',
      }),
    );

    await request(app.getHttpServer())
      .get('/events?name=%20arena%20')
      .expect(200)
      .expect(({ body }) => {
        expect(body.total).toBe(1);
        expect(body.items.map(({ name }: { name: string }) => name)).toEqual([
          'Festival ARENA XVIII',
        ]);
      });

    await request(app.getHttpServer())
      .get('/events?name=%20%20')
      .expect(200)
      .expect(({ body }) => {
        expect(body.total).toBe(2);
      });
  });

  it('returns an empty 200 page when no results or no later page exist', async () => {
    await request(app.getHttpServer())
      .get('/events?name=inexistente')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({ items: [], page: 1, limit: 20, total: 0 });
      });

    repository.seed(
      makeEvent({
        eventId: '00000000-0000-4000-8000-000000000041',
      }),
    );
    await request(app.getHttpServer())
      .get('/events?page=2')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({ items: [], page: 2, limit: 20, total: 1 });
      });
  });

  it('does not mutate repository data while listing', async () => {
    const event = makeEvent({
      eventId: '00000000-0000-4000-8000-000000000051',
    });
    repository.seed(event);
    const save = vi.spyOn(repository, 'save');

    await request(app.getHttpServer()).get('/events').expect(200);

    expect(save).not.toHaveBeenCalled();
    await expect(repository.findEventById(event.eventId)).resolves.toMatchObject(
      {
        eventId: event.eventId,
        status: EventStatus.PUBLISHED,
        date: event.date,
        location: event.location,
      },
    );
  });

  it('returns a generic 500 if persistence fails', async () => {
    vi.spyOn(repository, 'listPublishedEvents').mockRejectedValue(
      new Error('sensitive database detail'),
    );

    await request(app.getHttpServer())
      .get('/events')
      .expect(500)
      .expect(({ body }) => {
        expect(body).toEqual({
          statusCode: 500,
          message: 'Internal server error',
        });
        expect(JSON.stringify(body)).not.toContain('sensitive database detail');
      });
  });

  it.each([
    ['date', { date: null }],
    ['location', { location: null }],
  ] as const)(
    'returns a generic 500 without partial results when eligible %s is null',
    async (_field, invalidField) => {
      repository.seed(
        makeEvent({
          eventId: '00000000-0000-4000-8000-000000000061',
          date: new Date('2025-01-01T00:00:00.000Z'),
        }),
      );
      repository.seed(
        makeEvent({
          eventId: '00000000-0000-4000-8000-000000000062',
          ...invalidField,
        }),
      );

      await request(app.getHttpServer())
        .get('/events?page=1&limit=1')
        .expect(500)
        .expect(({ body }) => {
          expect(body).toEqual({
            statusCode: 500,
            message: 'Internal server error',
          });
        });
    },
  );
});
