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

describe('Cancel Event API (e2e, UC09)', () => {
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
    await request(server).patch(`/events/${eventId}/cancel`).send({ reason: 'budget' }).expect(409);
    await request(server).put(`/events/${eventId}/planning`).send(planning).expect(200);
    await request(server).patch(`/events/${eventId}/publish`).expect(200);
    await request(server).patch(`/events/${eventId}/start-sales`).send(sales).expect(200);
    return eventId;
  };

  it('CA-UC09-01/07: cancels, becomes final and leaves the public query', async () => {
    const server = app.getHttpServer();
    const eventId = await eventInOrganization();
    await request(server).get(`/events/${eventId}`).expect(200);

    await request(server)
      .patch(`/events/${eventId}/cancel`)
      .send({ reason: 'insufficient_sales' })
      .expect(200)
      .expect(({ body }) => {
        expect(body.status).toBe(EventStatus.CANCELLED);
        expect(body.cancellationReason).toBe('insufficient_sales');
      });

    const stored = await repository.findEventById(eventId);
    expect(stored?.getStatus()).toBe(EventStatus.CANCELLED);
    expect(stored?.cancellationReason).toBe('insufficient_sales');

    await request(server).patch(`/events/${eventId}/cancel`).send({ reason: 'budget' }).expect(409);
    await request(server).patch(`/events/${eventId}/reschedule`).send({ reason: 'weather' }).expect(409);
    await request(server).patch(`/events/${eventId}`).send({ name: 'Outro' }).expect(409);
    await request(server).get(`/events/${eventId}`).expect(404);
  });

  it('CA-UC09-03/04/05: invalid requests change nothing', async () => {
    const server = app.getHttpServer();
    const eventId = await eventInOrganization();

    await request(server).patch(`/events/${eventId}/cancel`).send({}).expect(422);
    await request(server).patch(`/events/${eventId}/cancel`).send({ reason: 'weather' }).expect(422);
    await request(server).patch(`/events/${eventId}/cancel`).send({ reason: 1 }).expect(400);
    await request(server).patch('/events/abc/cancel').send({ reason: 'budget' }).expect(400);
    await request(server)
      .patch('/events/00000000-0000-4000-8000-000000000999/cancel')
      .send({ reason: 'budget' })
      .expect(404);

    const stored = await repository.findEventById(eventId);
    expect(stored?.getStatus()).toBe(EventStatus.IN_ORGANIZATION);
    expect(stored?.cancellationReason).toBeNull();
  });
});
