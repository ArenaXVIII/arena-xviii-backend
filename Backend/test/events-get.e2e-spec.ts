import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { AppModule } from '../src/app.module.js';
import { Event } from '../src/modules/events/entities/event.entity.js';
import { InMemoryEventsRepository } from '../src/modules/events/repositories/in-memory-events.repository.js';

const updatedAt = new Date('2026-01-01T00:00:00.000Z');

const makeEvent = (overrides: {
  eventId: string;
  status?: EventStatus;
  date?: Date | null;
  location?: string | null;
  deletedAt?: Date | null;
}): Event =>
  new Event(
    overrides.eventId,
    'Arena XVIII',
    overrides.status ?? EventStatus.PUBLISHED,
    overrides.date === undefined
      ? new Date('2026-11-24T18:00:00.000Z')
      : overrides.date,
    overrides.location === undefined ? 'UTFPR Medianeira' : overrides.location,
    5000,
    ['responsible'],
    ['activity'],
    updatedAt,
    updatedAt,
    overrides.deletedAt ?? null,
  );

describe('Get Event API (e2e, UC27)', () => {
  let app: INestApplication<App>;
  let repository: InMemoryEventsRepository;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    repository = app.get(InMemoryEventsRepository);
  });

  afterEach(async () => {
    await app.close();
  });

  it('CA-UC27-01/08/10: returns the public fields of a published event without changing it', async () => {
    const eventId = '00000000-0000-4000-8000-000000000101';
    repository.seed(makeEvent({ eventId }));

    await request(app.getHttpServer())
      .get(`/events/${eventId}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({
          eventId,
          name: 'Arena XVIII',
          status: EventStatus.PUBLISHED,
          date: '2026-11-24T18:00:00.000Z',
          location: 'UTFPR Medianeira',
        });
      });

    const stored = await repository.findEventById(eventId);
    expect(stored?.getStatus()).toBe(EventStatus.PUBLISHED);
    expect(stored?.getUpdatedAt().toISOString()).toBe(updatedAt.toISOString());
  });

  it('CA-UC27-02/03/04: unknown, deleted and non-published events share the same 404 body', async () => {
    const deletedId = '00000000-0000-4000-8000-000000000102';
    const plannedId = '00000000-0000-4000-8000-000000000103';
    const planningId = '00000000-0000-4000-8000-000000000104';
    repository.seed(makeEvent({ eventId: deletedId, deletedAt: new Date() }));
    repository.seed(
      makeEvent({ eventId: plannedId, status: EventStatus.PLANNED }),
    );
    repository.seed(
      makeEvent({ eventId: planningId, status: EventStatus.PLANNING }),
    );

    for (const id of [
      '00000000-0000-4000-8000-000000000999',
      deletedId,
      plannedId,
      planningId,
    ]) {
      await request(app.getHttpServer())
        .get(`/events/${id}`)
        .expect(404)
        .expect(({ body }) => {
          expect(body).toEqual({ statusCode: 404, message: 'Event not found.' });
        });
    }
  });

  it('CA-UC27-05: returns 400 for a non-UUID identifier', async () => {
    await request(app.getHttpServer()).get('/events/abc').expect(400);
  });

  it('CA-UC27-06: returns generic 500 for an inconsistent published event', async () => {
    const eventId = '00000000-0000-4000-8000-000000000105';
    repository.seed(makeEvent({ eventId, location: null }));

    await request(app.getHttpServer())
      .get(`/events/${eventId}`)
      .expect(500)
      .expect(({ body }) => {
        expect(body).toEqual({
          statusCode: 500,
          message: 'Internal server error',
        });
      });
  });

  it('CA-UC27-09: unknown nested route under /events still returns 404', async () => {
    await request(app.getHttpServer())
      .get('/events/00000000-0000-4000-8000-000000000101/inexistente')
      .expect(404);
  });
});
