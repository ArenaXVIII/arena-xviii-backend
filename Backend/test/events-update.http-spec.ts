import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { EventNameChangeNotAllowedException } from '../src/common/exceptions/event-name-change-not-allowed.exception.js';
import { EventNameRequiredException } from '../src/common/exceptions/event-name-required.exception.js';
import { EventNotFoundException } from '../src/common/exceptions/event-not-found.exception.js';
import { Event } from '../src/modules/events/entities/event.entity.js';
import { EventsController } from '../src/modules/events/events.controller.js';
import { EventsExceptionFilter } from '../src/modules/events/events-exception.filter.js';
import { EventsService } from '../src/modules/events/services/events.service.js';

describe('Update Event HTTP contract (UC28)', () => {
  const eventId = '00000000-0000-4000-8000-000000000028';
  let app: INestApplication<App>;
  let eventsService: {
    renameEvent: ReturnType<typeof vi.fn>;
    getEventById: ReturnType<typeof vi.fn>;
    listEvents: ReturnType<typeof vi.fn>;
    publishEvent: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    eventsService = {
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

  it('CA-UC28-01/04: returns exactly the public fields and passes only the name', async () => {
    const event = new Event(
      eventId,
      'Arena XIX',
      EventStatus.PLANNING,
      null,
      null,
      5000,
      ['responsible'],
      ['activity'],
    );
    eventsService.renameEvent.mockResolvedValue(event);

    await request(app.getHttpServer())
      .patch(`/events/${eventId}`)
      .send({
        name: 'Arena XIX',
        status: 'closed',
        date: '2030-01-01',
        eventId: 'other',
      })
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({
          eventId,
          name: 'Arena XIX',
          status: EventStatus.PLANNING,
          date: null,
          location: null,
        });
      });

    expect(eventsService.renameEvent).toHaveBeenCalledWith(eventId, 'Arena XIX');
  });

  it('serializes a non-null date as ISO-8601', async () => {
    eventsService.renameEvent.mockResolvedValue(
      new Event(
        eventId,
        'Arena XIX',
        EventStatus.PUBLISHED,
        new Date('2026-11-24T18:00:00.000Z'),
        'UTFPR Medianeira',
      ),
    );

    await request(app.getHttpServer())
      .patch(`/events/${eventId}`)
      .send({ name: 'Arena XIX' })
      .expect(200)
      .expect(({ body }) => {
        expect(body.date).toBe('2026-11-24T18:00:00.000Z');
        expect(body.location).toBe('UTFPR Medianeira');
      });
  });

  it('CA-UC28-05: returns 400 for a non-UUID identifier without calling the service', async () => {
    await request(app.getHttpServer())
      .patch('/events/abc')
      .send({ name: 'Arena XIX' })
      .expect(400);

    expect(eventsService.renameEvent).not.toHaveBeenCalled();
  });

  it.each([
    ['missing', {}],
    ['empty', { name: '' }],
    ['non-string', { name: 123 }],
  ])(
    'CA-UC28-07: returns 400 for %s name without calling the service',
    async (_case, body) => {
      await request(app.getHttpServer())
        .patch(`/events/${eventId}`)
        .send(body)
        .expect(400)
        .expect(({ body: response }) => {
          expect(response.error).toBe('Bad Request');
        });

      expect(eventsService.renameEvent).not.toHaveBeenCalled();
    },
  );

  it('CA-UC28-07: returns 422 with the registration message for a blank name', async () => {
    eventsService.renameEvent.mockRejectedValue(new EventNameRequiredException());

    await request(app.getHttpServer())
      .patch(`/events/${eventId}`)
      .send({ name: '   ' })
      .expect(422)
      .expect(({ body }) => {
        expect(body).toEqual({
          statusCode: 422,
          message: 'Event name is required and cannot be empty.',
        });
      });
  });

  it('CA-UC28-06: returns 404 for unknown or deleted events', async () => {
    eventsService.renameEvent.mockRejectedValue(new EventNotFoundException());

    await request(app.getHttpServer())
      .patch(`/events/${eventId}`)
      .send({ name: 'Arena XIX' })
      .expect(404)
      .expect(({ body }) => {
        expect(body).toEqual({ statusCode: 404, message: 'Event not found.' });
      });
  });

  it('CA-UC28-08: returns 409 when the status does not allow renaming', async () => {
    eventsService.renameEvent.mockRejectedValue(
      new EventNameChangeNotAllowedException(),
    );

    await request(app.getHttpServer())
      .patch(`/events/${eventId}`)
      .send({ name: 'Arena XIX' })
      .expect(409)
      .expect(({ body }) => {
        expect(body).toEqual({
          statusCode: 409,
          message: 'Event name cannot be changed in the current status.',
        });
      });
  });

  it('CA-UC28-10: returns generic 500 on persistence failure', async () => {
    eventsService.renameEvent.mockRejectedValue(new Error('db detail'));

    await request(app.getHttpServer())
      .patch(`/events/${eventId}`)
      .send({ name: 'Arena XIX' })
      .expect(500)
      .expect(({ body }) => {
        expect(body).toEqual({
          statusCode: 500,
          message: 'Internal server error',
        });
      });
  });

  it('CA-UC28-12: PATCH /events/:eventId/publish is still served by the UC03 route', async () => {
    eventsService.publishEvent.mockResolvedValue({
      eventId,
      status: EventStatus.PUBLISHED,
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
      message: 'Evento divulgado com sucesso.',
    });

    await request(app.getHttpServer())
      .patch(`/events/${eventId}/publish`)
      .expect(200);

    expect(eventsService.publishEvent).toHaveBeenCalledWith(eventId);
    expect(eventsService.renameEvent).not.toHaveBeenCalled();
  });
});
