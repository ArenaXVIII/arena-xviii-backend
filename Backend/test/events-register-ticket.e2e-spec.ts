import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { TicketStatus } from '../src/common/enum/ticket-status.enum.js';
import { AppModule } from '../src/app.module.js';
import { InMemoryEventsRepository } from '../src/modules/events/repositories/in-memory-events.repository.js';
import { InMemoryTicketsRepository } from '../src/modules/events/repositories/in-memory-tickets.repository.js';

const eventPlanning = (date: Date) => ({
  date: date.toISOString(),
  location: 'Ginásio UTFPR',
  budget: 5000,
  responsibles: ['Diretoria'],
  activities: ['Futsal'],
});

describe('Register Ticket API (e2e, UC05)', () => {
  let app: INestApplication<App>;
  let repository: InMemoryEventsRepository;
  let ticketsRepository: InMemoryTicketsRepository;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    repository = app.get(InMemoryEventsRepository);
    ticketsRepository = app.get(InMemoryTicketsRepository);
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
    const now = Date.now();
    const date = new Date(now + 2 * 24 * 60 * 60 * 1000);
    const salesDeadline = new Date(now + 24 * 60 * 60 * 1000);
    await request(server)
      .put(`/events/${eventId}/planning`)
      .send(eventPlanning(date))
      .expect(200);
    await request(server).patch(`/events/${eventId}/publish`).expect(200);
    await request(server)
      .patch(`/events/${eventId}/start-sales`)
      .send({ ticketPrice: 25, salesDeadline: salesDeadline.toISOString() })
      .expect(200);
    return eventId;
  };

  it('CA-UC05-01: registers and persists a pending ticket for an open event', async () => {
    const server = app.getHttpServer();
    const eventId = await eventInOrganization();

    const response = await request(server)
      .post(`/events/${eventId}/tickets`)
      .send({ name: 'Ana Pessoa', email: 'ana@example.com' })
      .expect(201);

    expect(response.body.status).toBe(TicketStatus.PENDING);
    expect(response.body.eventId).toBe(eventId);
    const stored = await ticketsRepository.findById(response.body.ticketId);
    expect(stored?.getStatus()).toBe(TicketStatus.PENDING);
    expect(stored?.name).toBe('Ana Pessoa');
  });

  it('CA-UC05-05/06: rejects missing fields and invalid email format', async () => {
    const server = app.getHttpServer();
    const eventId = await eventInOrganization();

    await request(server).post(`/events/${eventId}/tickets`).send({}).expect(422);
    await request(server)
      .post(`/events/${eventId}/tickets`)
      .send({ name: 'Ana', email: '' })
      .expect(400);
    await request(server)
      .post(`/events/${eventId}/tickets`)
      .send({ name: 'Ana', email: 'invalid' })
      .expect(400);

    const event = await repository.findEventById(eventId);
    expect(event?.getStatus()).toBe(EventStatus.IN_ORGANIZATION);
  });
});
