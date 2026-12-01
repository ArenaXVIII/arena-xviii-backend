import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { TicketStatus } from '../src/common/enum/ticket-status.enum.js';
import { EventsController } from '../src/modules/events/events.controller.js';
import { EventsExceptionFilter } from '../src/modules/events/events-exception.filter.js';
import { EventsService } from '../src/modules/events/services/events.service.js';

describe('Confirm Ticket HTTP contract (UC06)', () => {
  const eventId = '00000000-0000-4000-8000-000000000005';
  const ticketId = '00000000-0000-4000-8000-000000000061';
  let app: INestApplication<App>;
  let eventsService: Record<string, ReturnType<typeof vi.fn>>;

  beforeEach(async () => {
    eventsService = {
      confirmTicket: vi.fn(),
    };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EventsController],
      providers: [{ provide: EventsService, useValue: eventsService }, EventsExceptionFilter],
    }).compile();
    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterEach(async () => app.close());

  it('CA-UC06-01/08: returns only the confirmation fields', async () => {
    eventsService.confirmTicket.mockResolvedValue({
      ticketId,
      eventId,
      name: 'Ana Pessoa',
      email: 'ana@example.com',
      status: TicketStatus.CONFIRMED,
      paymentAmount: 25,
      updatedAt: new Date('2026-12-01T12:30:00.000Z'),
      message: 'Ingresso confirmado com sucesso.',
      internalNote: 'must not escape',
    });
    await request(app.getHttpServer())
      .patch(`/events/${eventId}/tickets/${ticketId}/confirm`)
      .expect(200)
      .expect(({ body }) => expect(body).toEqual({
        ticketId,
        eventId,
        name: 'Ana Pessoa',
        email: 'ana@example.com',
        status: TicketStatus.CONFIRMED,
        paymentAmount: 25,
        updatedAt: '2026-12-01T12:30:00.000Z',
        message: 'Ingresso confirmado com sucesso.',
      }));
  });

  it('CA-UC06-06: invalid IDs return 400 without calling the service', async () => {
    await request(app.getHttpServer()).patch('/events/not-a-uuid/tickets/not-a-uuid/confirm').expect(400);
    expect(eventsService.confirmTicket).not.toHaveBeenCalled();
  });
});
