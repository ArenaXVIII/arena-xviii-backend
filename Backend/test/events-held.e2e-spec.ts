import { randomUUID } from 'node:crypto';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { AppModule } from '../src/app.module.js';
import { Event } from '../src/modules/events/entities/event.entity.js';
import { InMemoryEventsRepository } from '../src/modules/events/repositories/in-memory-events.repository.js';

describe('Register Event Held API (e2e, UC10)', () => {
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

  const seedEvent = (
    status: EventStatus,
    date: Date | null = new Date(Date.now() - 60_000),
  ): string => {
    const eventId = randomUUID();
    const stamp = new Date('2026-01-01T00:00:00.000Z');
    repository.seed(
      new Event(
        eventId,
        'Arena XVIII',
        status,
        date,
        'Ginásio UTFPR',
        5000,
        ['Diretoria'],
        ['Futsal'],
        stamp,
        stamp,
        null,
        25,
        new Date('2026-05-31T23:59:00.000Z'),
      ),
    );
    return eventId;
  };

  it('CA-UC10-01/07: registers a past event as held and removes it from public lookup', async () => {
    const eventId = seedEvent(EventStatus.IN_ORGANIZATION);

    await request(app.getHttpServer())
      .patch(`/events/${eventId}/held`)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({
          eventId,
          status: EventStatus.HELD,
          updatedAt: expect.any(String),
          message: 'Realização do evento registrada com sucesso.',
        });
      });

    const stored = await repository.findEventById(eventId);
    expect(stored?.getStatus()).toBe(EventStatus.HELD);
    await request(app.getHttpServer()).get(`/events/${eventId}`).expect(404);
  });

  it('CA-UC10-04: rejects a future event date without changing it', async () => {
    const eventId = seedEvent(
      EventStatus.IN_ORGANIZATION,
      new Date(Date.now() + 60_000),
    );

    await request(app.getHttpServer())
      .patch(`/events/${eventId}/held`)
      .expect(409);

    const stored = await repository.findEventById(eventId);
    expect(stored?.getStatus()).toBe(EventStatus.IN_ORGANIZATION);
  });

  it('CA-UC10-02/03: rejects missing events and events in another state', async () => {
    const plannedEventId = seedEvent(EventStatus.PLANNED);

    await request(app.getHttpServer())
      .patch('/events/00000000-0000-4000-8000-000000000999/held')
      .expect(404);
    await request(app.getHttpServer())
      .patch(`/events/${plannedEventId}/held`)
      .expect(409);

    const stored = await repository.findEventById(plannedEventId);
    expect(stored?.getStatus()).toBe(EventStatus.PLANNED);
  });
});
