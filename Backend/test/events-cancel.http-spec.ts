import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { EventInvalidCancellationReasonException } from '../src/common/exceptions/event-invalid-cancellation-reason.exception.js';
import { EventNotCancellableException } from '../src/common/exceptions/event-not-cancellable.exception.js';
import { EventNotFoundException } from '../src/common/exceptions/event-not-found.exception.js';
import { EventsController } from '../src/modules/events/events.controller.js';
import { EventsExceptionFilter } from '../src/modules/events/events-exception.filter.js';
import { EventsService } from '../src/modules/events/services/events.service.js';

describe('Cancel Event HTTP contract (UC09)', () => {
  const eventId = '00000000-0000-4000-8000-000000000009';
  let app: INestApplication<App>;
  let eventsService: Record<string, ReturnType<typeof vi.fn>>;

  beforeEach(async () => {
    eventsService = {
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

  it('CA-UC09-01: returns 200 with the transition summary only', async () => {
    eventsService.cancelEvent.mockResolvedValue({
      eventId,
      status: EventStatus.CANCELLED,
      cancellationReason: 'budget',
      updatedAt: new Date('2026-12-01T12:00:00.000Z'),
      message: 'Evento cancelado com sucesso.',
      internalNote: 'must not escape',
    });

    await request(app.getHttpServer())
      .patch(`/events/${eventId}/cancel`)
      .send({ reason: 'budget', status: 'planned' })
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({
          eventId,
          status: EventStatus.CANCELLED,
          cancellationReason: 'budget',
          updatedAt: '2026-12-01T12:00:00.000Z',
          message: 'Evento cancelado com sucesso.',
        });
      });
    expect(eventsService.cancelEvent).toHaveBeenCalledWith(eventId, 'budget');
  });

  it('CA-UC09-03: a missing reason reaches the domain as null', async () => {
    eventsService.cancelEvent.mockRejectedValue(
      new EventInvalidCancellationReasonException(),
    );

    await request(app.getHttpServer())
      .patch(`/events/${eventId}/cancel`)
      .send({})
      .expect(422)
      .expect(({ body }) =>
        expect(body).toEqual({
          statusCode: 422,
          message:
            'Cancellation reason is required and must be budget, venue, insufficient_sales or supplier.',
        }),
      );
    expect(eventsService.cancelEvent).toHaveBeenCalledWith(eventId, null);
  });

  it.each([
    ['eventId not UUID', '/events/abc/cancel', { reason: 'budget' }],
    ['reason not a string', `/events/${eventId}/cancel`, { reason: 1 }],
  ])('CA-UC09-05: %s returns 400 without calling the service', async (_case, url, payload) => {
    await request(app.getHttpServer()).patch(url).send(payload).expect(400);
    expect(eventsService.cancelEvent).not.toHaveBeenCalled();
  });

  it.each([
    [new EventNotFoundException(), 404, { statusCode: 404, message: 'Event not found.' }],
    [
      new EventNotCancellableException(),
      409,
      { statusCode: 409, message: 'Only events in organization can be cancelled.' },
    ],
    [new Error('db detail'), 500, { statusCode: 500, message: 'Internal server error' }],
  ])('CA-UC09-02/04/06: maps %s to %i', async (error, status, expected) => {
    eventsService.cancelEvent.mockRejectedValue(error);

    await request(app.getHttpServer())
      .patch(`/events/${eventId}/cancel`)
      .send({ reason: 'venue' })
      .expect(status)
      .expect(({ body }) => expect(body).toEqual(expected));
  });
});
