import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { EventInvalidRescheduleReasonException } from '../src/common/exceptions/event-invalid-reschedule-reason.exception.js';
import { EventNotFoundException } from '../src/common/exceptions/event-not-found.exception.js';
import { EventNotInOrganizationException } from '../src/common/exceptions/event-not-in-organization.exception.js';
import { EventsController } from '../src/modules/events/events.controller.js';
import { EventsExceptionFilter } from '../src/modules/events/events-exception.filter.js';
import { EventsService } from '../src/modules/events/services/events.service.js';

describe('Reschedule Event HTTP contract (UC08)', () => {
  const eventId = '00000000-0000-4000-8000-000000000008';
  let app: INestApplication<App>;
  let eventsService: Record<string, ReturnType<typeof vi.fn>>;

  beforeEach(async () => {
    eventsService = {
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

  it('CA-UC08-01: returns 200 with the transition summary only', async () => {
    eventsService.rescheduleEvent.mockResolvedValue({
      eventId,
      status: EventStatus.RESCHEDULED,
      rescheduleReason: 'weather',
      updatedAt: new Date('2026-12-01T12:00:00.000Z'),
      message: 'Evento remarcado com sucesso.',
      internalNote: 'must not escape',
    });

    await request(app.getHttpServer())
      .patch(`/events/${eventId}/reschedule`)
      .send({ reason: 'weather', status: 'closed' })
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({
          eventId,
          status: EventStatus.RESCHEDULED,
          rescheduleReason: 'weather',
          updatedAt: '2026-12-01T12:00:00.000Z',
          message: 'Evento remarcado com sucesso.',
        });
      });
    expect(eventsService.rescheduleEvent).toHaveBeenCalledWith(eventId, 'weather');
  });

  it('CA-UC08-03: a missing reason reaches the domain as null', async () => {
    eventsService.rescheduleEvent.mockRejectedValue(
      new EventInvalidRescheduleReasonException(),
    );

    await request(app.getHttpServer())
      .patch(`/events/${eventId}/reschedule`)
      .send({})
      .expect(422)
      .expect(({ body }) =>
        expect(body).toEqual({
          statusCode: 422,
          message: 'Reschedule reason is required and must be weather or venue.',
        }),
      );
    expect(eventsService.rescheduleEvent).toHaveBeenCalledWith(eventId, null);
  });

  it.each([
    ['eventId not UUID', '/events/abc/reschedule', { reason: 'weather' }],
    ['reason not a string', `/events/${eventId}/reschedule`, { reason: 1 }],
  ])('CA-UC08-05: %s returns 400 without calling the service', async (_case, url, payload) => {
    await request(app.getHttpServer()).patch(url).send(payload).expect(400);
    expect(eventsService.rescheduleEvent).not.toHaveBeenCalled();
  });

  it.each([
    [new EventNotFoundException(), 404, { statusCode: 404, message: 'Event not found.' }],
    [
      new EventNotInOrganizationException(),
      409,
      { statusCode: 409, message: 'Only events in organization can be rescheduled.' },
    ],
    [new Error('db detail'), 500, { statusCode: 500, message: 'Internal server error' }],
  ])('CA-UC08-02/04/06: maps %s to %i', async (error, status, expected) => {
    eventsService.rescheduleEvent.mockRejectedValue(error);

    await request(app.getHttpServer())
      .patch(`/events/${eventId}/reschedule`)
      .send({ reason: 'venue' })
      .expect(status)
      .expect(({ body }) => expect(body).toEqual(expected));
  });
});
