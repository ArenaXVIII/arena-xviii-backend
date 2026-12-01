import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { AppModule } from '../src/app.module.js';
import { Event } from '../src/modules/events/entities/event.entity.js';
import { InMemoryEventsRepository } from '../src/modules/events/repositories/in-memory-events.repository.js';

const body = {
  date: '2026-11-24T18:00:00.000Z',
  location: ' Ginásio UTFPR ',
  budget: 5000,
  responsibles: ['Diretoria'],
  activities: ['Futsal'],
};
const stamp = new Date('2026-01-01T00:00:00.000Z');

describe('Define Event Planning API (e2e, UC02)', () => {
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

  const createEvent = async (): Promise<string> => {
    const created = await request(app.getHttpServer())
      .post('/events')
      .send({ name: 'Arena XVIII' })
      .expect(201);
    return created.body.eventId as string;
  };

  it('CA-UC02-01/10: created event is planned, then publishable and publicly visible', async () => {
    const eventId = await createEvent();

    await request(app.getHttpServer())
      .put(`/events/${eventId}/planning`)
      .send(body)
      .expect(200)
      .expect(({ body: response }) => {
        expect(response.eventId).toBe(eventId);
        expect(response.status).toBe(EventStatus.PLANNED);
      });

    const stored = await repository.findEventById(eventId);
    expect(stored?.location).toBe('Ginásio UTFPR');
    expect(stored?.budget).toBe(5000);
    expect(stored?.responsibles).toEqual(['Diretoria']);
    expect(stored?.activities).toEqual(['Futsal']);

    await request(app.getHttpServer())
      .patch(`/events/${eventId}/publish`)
      .expect(200);
    await request(app.getHttpServer())
      .get(`/events/${eventId}`)
      .expect(200)
      .expect(({ body: response }) => {
        expect(response).toEqual({
          eventId,
          name: 'Arena XVIII',
          status: EventStatus.PUBLISHED,
          date: '2026-11-24T18:00:00.000Z',
          location: 'Ginásio UTFPR',
        });
      });
    await request(app.getHttpServer())
      .get('/events?name=Arena%20XVIII')
      .expect(200)
      .expect(({ body: response }) =>
        expect(response.items.map((item: { eventId: string }) => item.eventId)).toContain(eventId),
      );
  });

  it('CA-UC02-02/06: rescheduled event needs a new date', async () => {
    const eventId = '00000000-0000-4000-8000-000000000302';
    repository.seed(
      new Event(
        eventId,
        'Arena XVIII',
        EventStatus.RESCHEDULED,
        new Date(body.date),
        'Ginásio UTFPR',
        5000,
        ['Diretoria'],
        ['Futsal'],
        stamp,
        stamp,
      ),
    );

    await request(app.getHttpServer())
      .put(`/events/${eventId}/planning`)
      .send(body)
      .expect(422);
    expect((await repository.findEventById(eventId))?.getStatus()).toBe(
      EventStatus.RESCHEDULED,
    );

    await request(app.getHttpServer())
      .put(`/events/${eventId}/planning`)
      .send({ ...body, date: '2026-12-05T18:00:00.000Z' })
      .expect(200);
    const stored = await repository.findEventById(eventId);
    expect(stored?.getStatus()).toBe(EventStatus.PLANNED);
    expect(stored?.date?.toISOString()).toBe('2026-12-05T18:00:00.000Z');
  });

  it('CA-UC02-03/04/05/07: rejected requests change nothing', async () => {
    const eventId = await createEvent();

    await request(app.getHttpServer())
      .put(`/events/${eventId}/planning`)
      .send({ location: 'Ginásio UTFPR' })
      .expect(422)
      .expect(({ body: response }) =>
        expect(response.missingFields).toEqual([
          'date',
          'budget',
          'responsibles',
          'activities',
        ]),
      );
    await request(app.getHttpServer())
      .put(`/events/${eventId}/planning`)
      .send({ ...body, budget: -10 })
      .expect(422);

    const stored = await repository.findEventById(eventId);
    expect(stored?.getStatus()).toBe(EventStatus.PLANNING);
    expect(stored?.location).toBeNull();
    expect(stored?.budget).toBeNull();

    await request(app.getHttpServer())
      .put(`/events/${eventId}/planning`)
      .send(body)
      .expect(200);
    await request(app.getHttpServer())
      .put(`/events/${eventId}/planning`)
      .send({ ...body, location: 'Outro local' })
      .expect(409);
    expect((await repository.findEventById(eventId))?.location).toBe('Ginásio UTFPR');

    await request(app.getHttpServer())
      .put('/events/00000000-0000-4000-8000-000000000999/planning')
      .send(body)
      .expect(404);
  });
});
