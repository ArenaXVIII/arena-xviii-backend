import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { TicketStatus } from '../src/common/enum/ticket-status.enum.js';
import { AppModule } from '../src/app.module.js';
import { InMemoryEventsRepository } from '../src/modules/events/repositories/in-memory-events.repository.js';
import { InMemoryTicketsRepository } from '../src/modules/events/repositories/in-memory-tickets.repository.js';

const planning = (date: Date) => ({
  date: date.toISOString(),
  location: 'Ginásio UTFPR',
  budget: 5000,
  responsibles: ['Diretoria'],
  activities: ['Futsal'],
});

describe('Confirm Ticket API (e2e, UC06)', () => {
  let app: INestApplication<App>;
  let ticketsRepository: InMemoryTicketsRepository;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    ticketsRepository = app.get(InMemoryTicketsRepository);
  });

  afterEach(async () => app.close());

  const prepare = async (ticketPrice: number) => {
    const server = app.getHttpServer();
    const created = await request(server).post('/events').send({ name: 'Arena XVIII' }).expect(201);
    const eventId = created.body.eventId as string;
    await request(server).put(`/events/${eventId}/planning`).send(planning(new Date(Date.now() + 2 * 86400000))).expect(200);
    await request(server).patch(`/events/${eventId}/publish`).expect(200);
    await request(server).patch(`/events/${eventId}/start-sales`).send({ ticketPrice, salesDeadline: new Date(Date.now() + 86400000).toISOString() }).expect(200);
    const registered = await request(server).post(`/events/${eventId}/tickets`).send({ name: 'Ana Pessoa', email: 'ana@example.com' }).expect(201);
    return { server, eventId, ticketId: registered.body.ticketId as string };
  };

  it('CA-UC06-01/02: confirms paid and free tickets', async () => {
    const paid = await prepare(25);
    const response = await request(paid.server).patch(`/events/${paid.eventId}/tickets/${paid.ticketId}/confirm`).expect(200);
    expect(response.body.status).toBe(TicketStatus.CONFIRMED);
    expect(response.body.paymentAmount).toBe(25);
    expect((await ticketsRepository.findById(paid.ticketId))?.paymentAmount).toBe(25);

    const free = await prepare(0);
    const freeResponse = await request(free.server).patch(`/events/${free.eventId}/tickets/${free.ticketId}/confirm`).expect(200);
    expect(freeResponse.body.status).toBe(TicketStatus.CONFIRMED);
    expect(freeResponse.body.paymentAmount).toBe(0);
  });

  it('CA-UC06-03/04: rejects unknown and already confirmed tickets', async () => {
    const prepared = await prepare(25);
    await request(prepared.server).patch(`/events/${prepared.eventId}/tickets/00000000-0000-4000-8000-000000000099/confirm`).expect(404);
    await request(prepared.server).patch(`/events/${prepared.eventId}/tickets/${prepared.ticketId}/confirm`).expect(200);
    await request(prepared.server).patch(`/events/${prepared.eventId}/tickets/${prepared.ticketId}/confirm`).expect(409);
  });
});
