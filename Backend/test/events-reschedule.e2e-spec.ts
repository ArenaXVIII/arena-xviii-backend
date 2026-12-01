import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { AppModule } from '../src/app.module.js';
import { InMemoryEventsRepository } from '../src/modules/events/repositories/in-memory-events.repository.js';

const planning = {
  date: '2099-06-01T18:00:00.000Z',
  location: 'Ginásio UTFPR',
  budget: 5000,
  responsibles: ['Diretoria'],
  activities: ['Futsal'],
};
const sales = { ticketPrice: 25, salesDeadline: '2099-05-31T23:59:00.000Z' };

describe('Reschedule Event API (e2e, UC08)', () => {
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

  const eventInOrganization = async (): Promise<string> => {
    const server = app.getHttpServer();
    const created = await request(server)
      .post('/events')
      .send({ name: 'Arena XVIII' })
      .expect(201);
    const eventId = created.body.eventId as string;
    await request(server).put(`/events/${eventId}/planning`).send(planning).expect(200);
    await request(server).patch(`/events/${eventId}/publish`).expect(200);
    await request(server)
      .patch(`/events/${eventId}/reschedule`)
      .send({ reason: 'weather' })
      .expect(409);
    await request(server).patch(`/events/${eventId}/start-sales`).send(sales).expect(200);
    return eventId;
  };

  it('CA-UC08-01/07: reschedule, then UC02 requires a new date and replans the event', async () => {
    const server = app.getHttpServer();
    const eventId = await eventInOrganization();

    await request(server)
      .patch(`/events/${eventId}/reschedule`)
      .send({ reason: 'weather' })
      .expect(200)
      .expect(({ body }) => {
        expect(body.status).toBe(EventStatus.RESCHEDULED);
        expect(body.rescheduleReason).toBe('weather');
      });

    const stored = await repository.findEventById(eventId);
    expect(stored?.getStatus()).toBe(EventStatus.RESCHEDULED);
    expect(stored?.rescheduleReason).toBe('weather');
    expect(stored?.date?.toISOString()).toBe(planning.date);

    await request(server)
      .patch(`/events/${eventId}/reschedule`)
      .send({ reason: 'venue' })
      .expect(409);
    await request(server).put(`/events/${eventId}/planning`).send(planning).expect(422);
    await request(server)
      .put(`/events/${eventId}/planning`)
      .send({ ...planning, date: '2099-07-01T18:00:00.000Z' })
      .expect(200)
      .expect(({ body }) => expect(body.status).toBe(EventStatus.PLANNED));
  });

  it('CA-UC08-03/04/05: invalid requests change nothing', async () => {
    const server = app.getHttpServer();
    const eventId = await eventInOrganization();

    await request(server).patch(`/events/${eventId}/reschedule`).send({}).expect(422);
    await request(server)
      .patch(`/events/${eventId}/reschedule`)
      .send({ reason: 'falta de verba' })
      .expect(422);
    await request(server)
      .patch(`/events/${eventId}/reschedule`)
      .send({ reason: 1 })
      .expect(400);
    await request(server)
      .patch('/events/abc/reschedule')
      .send({ reason: 'weather' })
      .expect(400);
    await request(server)
      .patch('/events/00000000-0000-4000-8000-000000000999/reschedule')
      .send({ reason: 'weather' })
      .expect(404);

    const stored = await repository.findEventById(eventId);
    expect(stored?.getStatus()).toBe(EventStatus.IN_ORGANIZATION);
    expect(stored?.rescheduleReason).toBeNull();
  });
});
