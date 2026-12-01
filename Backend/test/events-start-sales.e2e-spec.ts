import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { AppModule } from '../src/app.module.js';
import { InMemoryEventsRepository } from '../src/modules/events/repositories/in-memory-events.repository.js';

// Datas futuras: o prazo de vendas precisa ser posterior ao momento da requisicao.
const planning = {
  date: '2099-06-01T18:00:00.000Z',
  location: 'Ginásio UTFPR',
  budget: 5000,
  responsibles: ['Diretoria'],
  activities: ['Futsal'],
};
const sales = { ticketPrice: 25.5, salesDeadline: '2099-05-31T23:59:00.000Z' };

describe('Start Sales API (e2e, UC04)', () => {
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

  const publishedEvent = async (): Promise<string> => {
    const server = app.getHttpServer();
    const created = await request(server)
      .post('/events')
      .send({ name: 'Arena XVIII' })
      .expect(201);
    const eventId = created.body.eventId as string;
    await request(server).patch(`/events/${eventId}/start-sales`).send(sales).expect(409);
    await request(server).put(`/events/${eventId}/planning`).send(planning).expect(200);
    await request(server).patch(`/events/${eventId}/start-sales`).send(sales).expect(409);
    await request(server).patch(`/events/${eventId}/publish`).expect(200);
    return eventId;
  };

  it('CA-UC04-01/02/06/11: full lifecycle up to in_organization with price and deadline', async () => {
    const server = app.getHttpServer();
    const eventId = await publishedEvent();

    await request(server)
      .patch(`/events/${eventId}/start-sales`)
      .send(sales)
      .expect(200)
      .expect(({ body }) => {
        expect(body.status).toBe(EventStatus.IN_ORGANIZATION);
        expect(body.ticketPrice).toBe(25.5);
        expect(body.salesDeadline).toBe(sales.salesDeadline);
      });

    const stored = await repository.findEventById(eventId);
    expect(stored?.getStatus()).toBe(EventStatus.IN_ORGANIZATION);
    expect(stored?.ticketPrice).toBe(25.5);
    expect(stored?.salesDeadline?.toISOString()).toBe(sales.salesDeadline);
    expect(stored?.location).toBe('Ginásio UTFPR');

    await request(server).patch(`/events/${eventId}/start-sales`).send(sales).expect(409);
    // Decisao de 2026-12-01: evento com vendas abertas continua publico.
    await request(server)
      .get(`/events/${eventId}`)
      .expect(200)
      .expect(({ body }) => expect(body.status).toBe(EventStatus.IN_ORGANIZATION));
  });

  it('CA-UC04-08/09/10: invalid sales data returns 422 and nothing is saved', async () => {
    const server = app.getHttpServer();
    const eventId = await publishedEvent();

    await request(server)
      .patch(`/events/${eventId}/start-sales`)
      .send({})
      .expect(422)
      .expect(({ body }) =>
        expect(body.missingFields).toEqual(['ticketPrice', 'salesDeadline']),
      );
    await request(server)
      .patch(`/events/${eventId}/start-sales`)
      .send({ ...sales, ticketPrice: -1 })
      .expect(422);
    await request(server)
      .patch(`/events/${eventId}/start-sales`)
      .send({ ...sales, salesDeadline: '2020-01-01T00:00:00.000Z' })
      .expect(422);
    await request(server)
      .patch(`/events/${eventId}/start-sales`)
      .send({ ...sales, salesDeadline: '2099-06-02T00:00:00.000Z' })
      .expect(422);

    const stored = await repository.findEventById(eventId);
    expect(stored?.getStatus()).toBe(EventStatus.PUBLISHED);
    expect(stored?.ticketPrice).toBeNull();
    expect(stored?.salesDeadline).toBeNull();
  });

  it('CA-UC04-03/04: unknown event 404 and invalid id 400', async () => {
    await request(app.getHttpServer())
      .patch('/events/00000000-0000-4000-8000-000000000999/start-sales')
      .send(sales)
      .expect(404);
    await request(app.getHttpServer())
      .patch('/events/abc/start-sales')
      .send(sales)
      .expect(400);
  });
});
