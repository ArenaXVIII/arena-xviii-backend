import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { EventDateNotReachedException } from '../src/common/exceptions/event-date-not-reached.exception.js';
import { EventNotFoundException } from '../src/common/exceptions/event-not-found.exception.js';
import { EventNotReadyToBeHeldException } from '../src/common/exceptions/event-not-ready-to-be-held.exception.js';
import { EventsController } from '../src/modules/events/events.controller.js';
import { EventsExceptionFilter } from '../src/modules/events/events-exception.filter.js';
import { EventsService } from '../src/modules/events/services/events.service.js';

describe('Register Event Held HTTP contract (UC10)', () => {
  const eventId = '00000000-0000-4000-8000-000000000010';
  let app: INestApplication<App>;
  let eventsService: Record<string, ReturnType<typeof vi.fn>>;

  beforeEach(async () => {
    eventsService = {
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

  it('CA-UC10-01: returns only the transition summary', async () => {
    eventsService.registerEventHeld.mockResolvedValue({
      eventId,
      status: EventStatus.HELD,
      updatedAt: new Date('2026-12-01T12:00:00.000Z'),
      message: 'Realização do evento registrada com sucesso.',
      internalNote: 'must not escape',
    });

    await request(app.getHttpServer())
      .patch(`/events/${eventId}/held`)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({
          eventId,
          status: EventStatus.HELD,
          updatedAt: '2026-12-01T12:00:00.000Z',
          message: 'Realização do evento registrada com sucesso.',
        });
      });
    expect(eventsService.registerEventHeld).toHaveBeenCalledWith(eventId);
  });

  it('CA-UC10-05: invalid event ID returns 400 without calling the service', async () => {
    await request(app.getHttpServer()).patch('/events/not-a-uuid/held').expect(400);
    expect(eventsService.registerEventHeld).not.toHaveBeenCalled();
  });

  it.each([
    [new EventNotFoundException(), 404, 'Event not found.'],
    [
      new EventNotReadyToBeHeldException(),
      409,
      'Only events in organization can be registered as held.',
    ],
    [new EventDateNotReachedException(), 409, 'Event date has not been reached.'],
    [new Error('database detail'), 500, 'Internal server error'],
  ])('CA-UC10-02/03/04/06: maps %s to %i', async (error, status, message) => {
    eventsService.registerEventHeld.mockRejectedValue(error);

    await request(app.getHttpServer())
      .patch(`/events/${eventId}/held`)
      .expect(status)
      .expect(({ body }) =>
        expect(body).toEqual({ statusCode: status, message }),
      );
  });
});
