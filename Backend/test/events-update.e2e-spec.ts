import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { AppModule } from '../src/app.module.js';
import { Event } from '../src/modules/events/entities/event.entity.js';
import { InMemoryEventsRepository } from '../src/modules/events/repositories/in-memory-events.repository.js';

const stamp = new Date('2026-01-01T00:00:00.000Z');

const makeEvent = (
  eventId: string,
  status: EventStatus = EventStatus.PUBLISHED,
  deletedAt: Date | null = null,
): Event =>
  new Event(
    eventId,
    'Arena XVIII',
    status,
    new Date('2026-11-24T18:00:00.000Z'),
    'UTFPR Medianeira',
    5000,
    ['responsible'],
    ['activity'],
    stamp,
    stamp,
    deletedAt,
  );

describe('Update Event API (e2e, UC28)', () => {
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

  const expectUnchanged = async (eventId: string) => {
    const stored = await repository.findEventById(eventId);
    expect(stored?.name).toBe('Arena XVIII');
    expect(stored?.getUpdatedAt().toISOString()).toBe(stamp.toISOString());
  };

  it('CA-UC28-01/02/04: renames, keeps other attributes and is visible through GET /events/:eventId', async () => {
    const eventId = '00000000-0000-4000-8000-000000000201';
    repository.seed(makeEvent(eventId));

    await request(app.getHttpServer())
      .patch(`/events/${eventId}`)
      .send({ name: '  Arena XIX  ', status: 'closed', location: 'Outro' })
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({
          eventId,
          name: 'Arena XIX',
          status: EventStatus.PUBLISHED,
          date: '2026-11-24T18:00:00.000Z',
          location: 'UTFPR Medianeira',
        });
      });

    const stored = await repository.findEventById(eventId);
    expect(stored?.name).toBe('Arena XIX');
    expect(stored?.getStatus()).toBe(EventStatus.PUBLISHED);
    expect(stored?.location).toBe('UTFPR Medianeira');
    expect(stored?.budget).toBe(5000);
    expect(stored?.responsibles).toEqual(['responsible']);
    expect(stored?.activities).toEqual(['activity']);
    expect(stored?.createdAt.toISOString()).toBe(stamp.toISOString());
    expect(stored!.getUpdatedAt().getTime()).toBeGreaterThan(stamp.getTime());

    await request(app.getHttpServer())
      .get(`/events/${eventId}`)
      .expect(200)
      .expect(({ body }) => expect(body.name).toBe('Arena XIX'));
  });

  it('CA-UC28-01: works for a freshly created planning event with null date and location', async () => {
    const created = await request(app.getHttpServer())
      .post('/events')
      .send({ name: 'Arena XVIII' })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/events/${created.body.eventId}`)
      .send({ name: 'Arena XIX' })
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({
          eventId: created.body.eventId,
          name: 'Arena XIX',
          status: EventStatus.PLANNING,
          date: null,
          location: null,
        });
      });
  });

  it('CA-UC28-03: same name keeps updatedAt', async () => {
    const eventId = '00000000-0000-4000-8000-000000000202';
    repository.seed(makeEvent(eventId));

    await request(app.getHttpServer())
      .patch(`/events/${eventId}`)
      .send({ name: ' Arena XVIII ' })
      .expect(200);

    await expectUnchanged(eventId);
  });

  it('CA-UC28-06/09: unknown and deleted events return 404 and nothing is saved', async () => {
    const deletedId = '00000000-0000-4000-8000-000000000203';
    repository.seed(makeEvent(deletedId, EventStatus.PUBLISHED, new Date()));

    for (const id of [deletedId, '00000000-0000-4000-8000-000000000999']) {
      await request(app.getHttpServer())
        .patch(`/events/${id}`)
        .send({ name: 'Arena XIX' })
        .expect(404)
        .expect(({ body }) =>
          expect(body).toEqual({ statusCode: 404, message: 'Event not found.' }),
        );
    }

    const stored = await repository.findEventById(deletedId);
    expect(stored?.name).toBe('Arena XVIII');
    expect(await repository.findEventById('00000000-0000-4000-8000-000000000999')).toBeNull();
  });

  it('CA-UC28-05/07/09: invalid identifier or name returns 400/422 and nothing is saved', async () => {
    const eventId = '00000000-0000-4000-8000-000000000204';
    repository.seed(makeEvent(eventId));

    await request(app.getHttpServer())
      .patch('/events/abc')
      .send({ name: 'Arena XIX' })
      .expect(400);
    for (const body of [{}, { name: '' }, { name: 123 }]) {
      await request(app.getHttpServer())
        .patch(`/events/${eventId}`)
        .send(body)
        .expect(400);
    }
    await request(app.getHttpServer())
      .patch(`/events/${eventId}`)
      .send({ name: '   ' })
      .expect(422)
      .expect(({ body }) =>
        expect(body.message).toBe('Event name is required and cannot be empty.'),
      );

    await expectUnchanged(eventId);
  });

  it('CA-UC28-08/09: cancelled and closed events return 409 and nothing is saved', async () => {
    const cancelledId = '00000000-0000-4000-8000-000000000205';
    const closedId = '00000000-0000-4000-8000-000000000206';
    repository.seed(makeEvent(cancelledId, EventStatus.CANCELLED));
    repository.seed(makeEvent(closedId, EventStatus.CLOSED));

    for (const id of [cancelledId, closedId]) {
      await request(app.getHttpServer())
        .patch(`/events/${id}`)
        .send({ name: 'Arena XIX' })
        .expect(409);
      await expectUnchanged(id);
    }
  });

  it('CA-UC28-11: two sequential updates keep the last value (last write wins)', async () => {
    const eventId = '00000000-0000-4000-8000-000000000207';
    repository.seed(makeEvent(eventId));

    for (const name of ['Primeiro nome', 'Segundo nome']) {
      await request(app.getHttpServer())
        .patch(`/events/${eventId}`)
        .send({ name })
        .expect(200);
    }

    expect((await repository.findEventById(eventId))?.name).toBe('Segundo nome');
  });
});
