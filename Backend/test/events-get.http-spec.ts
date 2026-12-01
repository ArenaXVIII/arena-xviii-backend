import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { EventNotFoundException } from '../src/common/exceptions/event-not-found.exception.js';
import { Event } from '../src/modules/events/entities/event.entity.js';
import { EventsController } from '../src/modules/events/events.controller.js';
import { EventsExceptionFilter } from '../src/modules/events/events-exception.filter.js';
import { EventsService } from '../src/modules/events/services/events.service.js';

describe('Get Event HTTP contract (UC27)', () => {
  const eventId = '00000000-0000-4000-8000-000000000027';
  let app: INestApplication<App>;
  let eventsService: {
    getEventById: ReturnType<typeof vi.fn>;
    listEvents: ReturnType<typeof vi.fn>;
    publishEvent: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    eventsService = {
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

  it('CA-UC27-01/08: returns exactly the public fields of the event', async () => {
    const event = new Event(
      eventId,
      'Arena XVIII',
      EventStatus.PUBLISHED,
      new Date('2026-11-24T18:00:00.000Z'),
      'UTFPR Medianeira',
      5000,
      ['responsible'],
      ['activity'],
    );
    Object.assign(event, { internalNote: 'must not escape' });
    eventsService.getEventById.mockResolvedValue(event);

    await request(app.getHttpServer())
      .get(`/events/${eventId}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({
          eventId,
          name: 'Arena XVIII',
          status: EventStatus.PUBLISHED,
          date: '2026-11-24T18:00:00.000Z',
          location: 'UTFPR Medianeira',
        });
      });

    expect(eventsService.getEventById).toHaveBeenCalledWith(eventId);
  });

  it('CA-UC27-02: returns 404 with the shared not-found body', async () => {
    eventsService.getEventById.mockRejectedValue(new EventNotFoundException());

    await request(app.getHttpServer())
      .get(`/events/${eventId}`)
      .expect(404)
      .expect(({ body }) => {
        expect(body).toEqual({ statusCode: 404, message: 'Event not found.' });
      });
  });

  it.each(['abc', 'rota-inexistente-uc26', '123'])(
    'CA-UC27-05/09: returns 400 for non-UUID identifier "%s" without calling the service',
    async (invalidId) => {
      await request(app.getHttpServer())
        .get(`/events/${invalidId}`)
        .expect(400)
        .expect(({ body }) => {
          expect(body.statusCode).toBe(400);
          expect(body.error).toBe('Bad Request');
          expect(body.message).toEqual(
            expect.arrayContaining([expect.stringContaining('eventId')]),
          );
        });

      expect(eventsService.getEventById).not.toHaveBeenCalled();
    },
  );

  it.each([
    ['date', { date: null }],
    ['location', { location: null }],
  ])(
    'CA-UC27-06: returns generic 500 when a published event has null %s',
    async (_field, override) => {
      const base = {
        date: new Date('2026-11-24T18:00:00.000Z') as Date | null,
        location: 'UTFPR Medianeira' as string | null,
        ...override,
      };
      eventsService.getEventById.mockResolvedValue(
        new Event(eventId, 'Arena XVIII', EventStatus.PUBLISHED, base.date, base.location),
      );

      await request(app.getHttpServer())
        .get(`/events/${eventId}`)
        .expect(500)
        .expect(({ body }) => {
          expect(body).toEqual({
            statusCode: 500,
            message: 'Internal server error',
          });
        });
    },
  );

  it('CA-UC27-07: returns generic 500 on persistence failure', async () => {
    eventsService.getEventById.mockRejectedValue(
      new Error('connection refused: SELECT * FROM events'),
    );

    await request(app.getHttpServer())
      .get(`/events/${eventId}`)
      .expect(500)
      .expect(({ body }) => {
        expect(body).toEqual({
          statusCode: 500,
          message: 'Internal server error',
        });
      });
  });

  it('CA-UC27-09: GET /events is still served by the listing route', async () => {
    eventsService.listEvents.mockResolvedValue({
      items: [],
      page: 1,
      limit: 20,
      total: 0,
    });

    await request(app.getHttpServer()).get('/events').expect(200);

    expect(eventsService.listEvents).toHaveBeenCalled();
    expect(eventsService.getEventById).not.toHaveBeenCalled();
  });
});
