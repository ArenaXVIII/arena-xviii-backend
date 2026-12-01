import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { EventInvalidSalesDeadlineException } from '../src/common/exceptions/event-invalid-sales-deadline.exception.js';
import { EventInvalidTicketPriceException } from '../src/common/exceptions/event-invalid-ticket-price.exception.js';
import { EventNotFoundException } from '../src/common/exceptions/event-not-found.exception.js';
import { EventNotPublishedException } from '../src/common/exceptions/event-not-published.exception.js';
import { EventSalesMissingFieldsException } from '../src/common/exceptions/event-sales-missing-fields.exception.js';
import { EventsController } from '../src/modules/events/events.controller.js';
import { EventsExceptionFilter } from '../src/modules/events/events-exception.filter.js';
import { EventsService } from '../src/modules/events/services/events.service.js';

describe('Start Sales HTTP contract (UC04)', () => {
  const eventId = '00000000-0000-4000-8000-000000000004';
  const body = { ticketPrice: 25, salesDeadline: '2030-05-31T23:59:00.000Z' };
  let app: INestApplication<App>;
  let eventsService: Record<string, ReturnType<typeof vi.fn>>;

  beforeEach(async () => {
    eventsService = {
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

  it('CA-UC04-01/11: returns 200 with the transition summary, price and deadline', async () => {
    eventsService.startSales.mockResolvedValue({
      eventId,
      status: EventStatus.IN_ORGANIZATION,
      ticketPrice: 25,
      salesDeadline: new Date(body.salesDeadline),
      updatedAt: new Date('2026-12-01T12:00:00.000Z'),
      message: 'Vendas/inscrições iniciadas com sucesso.',
      internalNote: 'must not escape',
    });

    await request(app.getHttpServer())
      .patch(`/events/${eventId}/start-sales`)
      .send({ ...body, status: 'closed' })
      .expect(200)
      .expect(({ body: response }) => {
        expect(response).toEqual({
          eventId,
          status: EventStatus.IN_ORGANIZATION,
          ticketPrice: 25,
          salesDeadline: '2030-05-31T23:59:00.000Z',
          updatedAt: '2026-12-01T12:00:00.000Z',
          message: 'Vendas/inscrições iniciadas com sucesso.',
        });
      });

    const [calledId, data] = eventsService.startSales.mock.calls[0];
    expect(calledId).toBe(eventId);
    expect(data.ticketPrice).toBe(25);
    expect(data.salesDeadline).toBeInstanceOf(Date);
    expect(data.salesDeadline.toISOString()).toBe(body.salesDeadline);
  });

  it('CA-UC04-08: missing fields reach the domain as null (422 comes from the domain)', async () => {
    eventsService.startSales.mockRejectedValue(
      new EventSalesMissingFieldsException(['ticketPrice', 'salesDeadline']),
    );

    await request(app.getHttpServer())
      .patch(`/events/${eventId}/start-sales`)
      .expect(422)
      .expect(({ body: response }) => {
        expect(response).toEqual({
          statusCode: 422,
          message: 'Ticket sales are missing information: ticketPrice, salesDeadline.',
          missingFields: ['ticketPrice', 'salesDeadline'],
        });
      });

    const [, data] = eventsService.startSales.mock.calls[0];
    expect(data).toEqual({ ticketPrice: null, salesDeadline: null });
  });

  it.each([
    ['eventId not UUID', '/events/abc/start-sales', body],
    ['price not a number', `/events/${eventId}/start-sales`, { ...body, ticketPrice: '25' }],
    ['deadline not ISO-8601', `/events/${eventId}/start-sales`, { ...body, salesDeadline: 'amanha' }],
  ])('CA-UC04-04: %s returns 400 without calling the service', async (_case, url, payload) => {
    await request(app.getHttpServer()).patch(url).send(payload).expect(400);
    expect(eventsService.startSales).not.toHaveBeenCalled();
  });

  it.each([
    [new EventNotFoundException(), 404, { statusCode: 404, message: 'Event not found.' }],
    [
      new EventNotPublishedException(),
      409,
      {
        statusCode: 409,
        message: 'Only published events can start sales or registrations.',
      },
    ],
    [
      new EventInvalidTicketPriceException(),
      422,
      { statusCode: 422, message: 'Ticket price must be a valid monetary amount.' },
    ],
    [
      new EventInvalidSalesDeadlineException(),
      422,
      {
        statusCode: 422,
        message: 'Sales deadline must be in the future and not after the event date.',
      },
    ],
    [new Error('db detail'), 500, { statusCode: 500, message: 'Internal server error' }],
  ])('CA-UC04-02/03/05/09/10: maps %s to %i', async (error, status, expected) => {
    eventsService.startSales.mockRejectedValue(error);

    await request(app.getHttpServer())
      .patch(`/events/${eventId}/start-sales`)
      .send(body)
      .expect(status)
      .expect(({ body: response }) => expect(response).toEqual(expected));
  });
});
