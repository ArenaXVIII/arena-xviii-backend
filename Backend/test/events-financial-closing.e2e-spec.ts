import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { AppModule } from '../src/app.module.js';
import { InMemoryEventsRepository } from '../src/modules/events/repositories/in-memory-events.repository.js';

const planning = (date: Date) => ({
  date: date.toISOString(),
  location: 'Ginasio UTFPR',
  budget: 5000,
  responsibles: ['Diretoria'],
  activities: ['Futsal'],
});

describe('Financial closing API (e2e, UC11)', () => {
  let app: INestApplication<App>;
  let eventsRepository: InMemoryEventsRepository;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    eventsRepository = app.get(InMemoryEventsRepository);
  });

  afterEach(async () => app.close());

  const createHeldEvent = async (pendingTickets: number): Promise<string> => {
    const server = app.getHttpServer();
    const created = await request(server)
      .post('/events')
      .send({ name: 'Arena XVIII' })
      .expect(201);
    const eventId = created.body.eventId as string;
    await request(server)
      .put(`/events/${eventId}/planning`)
      .send(planning(new Date(Date.now() + 2 * 86400000)))
      .expect(200);
    await request(server).patch(`/events/${eventId}/publish`).expect(200);
    await request(server)
      .patch(`/events/${eventId}/start-sales`)
      .send({
        ticketPrice: 25,
        salesDeadline: new Date(Date.now() + 86400000).toISOString(),
      })
      .expect(200);

    for (let index = 0; index < pendingTickets + 1; index += 1) {
      const ticket = await request(server)
        .post(`/events/${eventId}/tickets`)
        .send({ name: `Participante ${index}`, email: `p${index}@example.com` })
        .expect(201);
      if (index >= pendingTickets) {
        await request(server)
          .patch(
            `/events/${eventId}/tickets/${ticket.body.ticketId}/confirm`,
          )
          .expect(200);
      }
    }

    const event = await eventsRepository.findEventById(eventId);
    if (!event?.date) throw new Error('Expected the event date to be set.');
    event.registerEventHeld(new Date(event.date.getTime()));
    await eventsRepository.save(event);
    return eventId;
  };

  it('CA-UC11-01/02: closes an event using confirmed ticket revenue', async () => {
    const server = app.getHttpServer();
    const eventId = await createHeldEvent(0);
    const response = await request(server)
      .post(`/events/${eventId}/financial-closing`)
      .send({ expensesTotal: 7.5 })
      .expect(200);

    expect(response.body.ticketRevenue).toBe(25);
    expect(response.body.expensesTotal).toBe(7.5);
    expect(response.body.financialResult).toBe(17.5);
    expect(response.body.status).toBe(EventStatus.CLOSED);

    const stored = await eventsRepository.findEventById(eventId);
    expect(stored?.getStatus()).toBe(EventStatus.CLOSED);
    expect(stored?.financialResult).toBe(17.5);
  });

  it('CA-UC11-04: pending tickets block closing without mutating the event', async () => {
    const server = app.getHttpServer();
    const eventId = await createHeldEvent(1);
    const response = await request(server)
      .post(`/events/${eventId}/financial-closing`)
      .send({ expensesTotal: 0 })
      .expect(409);

    expect(response.body.pendingCount).toBe(1);
    const stored = await eventsRepository.findEventById(eventId);
    expect(stored?.getStatus()).toBe(EventStatus.HELD);
    expect(stored?.financialResult).toBeNull();
  });

  it('CA-UC11-03: missing expenses do not close the event', async () => {
    const server = app.getHttpServer();
    const eventId = await createHeldEvent(0);
    await request(server)
      .post(`/events/${eventId}/financial-closing`)
      .send({})
      .expect(422);
    const stored = await eventsRepository.findEventById(eventId);
    expect(stored?.getStatus()).toBe(EventStatus.HELD);
    expect(stored?.financialResult).toBeNull();
  });
});
