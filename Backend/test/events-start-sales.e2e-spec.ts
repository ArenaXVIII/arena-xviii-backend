import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { AppModule } from '../src/app.module.js';
import { InMemoryEventsRepository } from '../src/modules/events/repositories/in-memory-events.repository.js';

const planning = {
  date: '2026-11-24T18:00:00.000Z',
  location: 'Ginásio UTFPR',
  budget: 5000,
  responsibles: ['Diretoria'],
  activities: ['Futsal'],
};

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

  it('CA-UC04-01/02/06: full lifecycle up to in_organization', async () => {
    const server = app.getHttpServer();
    const created = await request(server)
      .post('/events')
      .send({ name: 'Arena XVIII' })
      .expect(201);
    const eventId = created.body.eventId as string;

    await request(server).patch(`/events/${eventId}/start-sales`).expect(409);
    await request(server).put(`/events/${eventId}/planning`).send(planning).expect(200);
    await request(server).patch(`/events/${eventId}/start-sales`).expect(409);
    await request(server).patch(`/events/${eventId}/publish`).expect(200);
    await request(server).get(`/events/${eventId}`).expect(200);

    await request(server)
      .patch(`/events/${eventId}/start-sales`)
      .expect(200)
      .expect(({ body }) => expect(body.status).toBe(EventStatus.IN_ORGANIZATION));

    const stored = await repository.findEventById(eventId);
    expect(stored?.getStatus()).toBe(EventStatus.IN_ORGANIZATION);
    expect(stored?.location).toBe('Ginásio UTFPR');

    await request(server).patch(`/events/${eventId}/start-sales`).expect(409);
    // Decisao de 2026-12-01: evento com vendas abertas continua publico.
    await request(server)
      .get(`/events/${eventId}`)
      .expect(200)
      .expect(({ body }) => expect(body.status).toBe(EventStatus.IN_ORGANIZATION));
  });

  it('CA-UC04-03/04: unknown event 404 and invalid id 400', async () => {
    await request(app.getHttpServer())
      .patch('/events/00000000-0000-4000-8000-000000000999/start-sales')
      .expect(404);
    await request(app.getHttpServer()).patch('/events/abc/start-sales').expect(400);
  });
});
