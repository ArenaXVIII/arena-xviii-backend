import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { TicketStatus } from '../src/common/enum/ticket-status.enum.js';
import { EventsController } from '../src/modules/events/events.controller.js';
import { EventsExceptionFilter } from '../src/modules/events/events-exception.filter.js';
import { EventsService } from '../src/modules/events/services/events.service.js';

describe('Register Ticket HTTP contract (UC05)', () => {
  const eventId = '00000000-0000-4000-8000-000000000005';
  let app: INestApplication<App>;
  let eventsService: Record<string, ReturnType<typeof vi.fn>>;

  beforeEach(async () => {
    eventsService = {
      registerTicket: vi.fn(),
      registerEventHeld: vi.fn(),
      cancelEvent: vi.fn(),
      rescheduleEvent: vi.fn(),
      startSales: vi.fn(),
      definePlanning: vi.fn(),
      renameEvent: vi.fn(),
      getEventById: vi.fn(),
      listEvents: vi.fn(),
      publishEvent: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [EventsController],
      providers: [
        { provide: EventsService, useValue: eventsService },
        EventsExceptionFilter,
      ],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('CA-UC05-01/08: returns only the ticket registration fields', async () => {
    eventsService.registerTicket.mockResolvedValue({
      ticketId: '00000000-0000-4000-8000-000000000051',
      eventId,
      name: 'Ana Pessoa',
      email: 'ana@example.com',
      status: TicketStatus.PENDING,
      createdAt: new Date('2026-12-01T12:00:00.000Z'),
      message: 'Ingresso registrado com sucesso.',
      internalNote: 'must not escape',
    });

    await request(app.getHttpServer())
      .post(`/events/${eventId}/tickets`)
      .send({ name: 'Ana Pessoa', email: 'ana@example.com' })
      .expect(201)
      .expect(({ body }) =>
        expect(body).toEqual({
          ticketId: '00000000-0000-4000-8000-000000000051',
          eventId,
          name: 'Ana Pessoa',
          email: 'ana@example.com',
          status: TicketStatus.PENDING,
          createdAt: '2026-12-01T12:00:00.000Z',
          message: 'Ingresso registrado com sucesso.',
        }),
      );
    expect(eventsService.registerTicket).toHaveBeenCalledWith(eventId, {
      name: 'Ana Pessoa',
      email: 'ana@example.com',
    });
  });

  it('CA-UC05-06: invalid event ID returns 400 without calling the service', async () => {
    await request(app.getHttpServer())
      .post('/events/not-a-uuid/tickets')
      .send({ name: 'Ana', email: 'ana@example.com' })
      .expect(400);
    expect(eventsService.registerTicket).not.toHaveBeenCalled();
  });
});
