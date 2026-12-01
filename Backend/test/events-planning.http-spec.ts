import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { EventInvalidBudgetException } from '../src/common/exceptions/event-invalid-budget.exception.js';
import { EventNotFoundException } from '../src/common/exceptions/event-not-found.exception.js';
import { EventPlanningMissingFieldsException } from '../src/common/exceptions/event-planning-missing-fields.exception.js';
import { EventPlanningNotAllowedException } from '../src/common/exceptions/event-planning-not-allowed.exception.js';
import { EventRescheduleRequiresNewDateException } from '../src/common/exceptions/event-reschedule-requires-new-date.exception.js';
import { EventsController } from '../src/modules/events/events.controller.js';
import { EventsExceptionFilter } from '../src/modules/events/events-exception.filter.js';
import { EventsService } from '../src/modules/events/services/events.service.js';

describe('Define Event Planning HTTP contract (UC02)', () => {
  const eventId = '00000000-0000-4000-8000-000000000002';
  const body = {
    date: '2026-11-24T18:00:00.000Z',
    location: 'Ginásio UTFPR',
    budget: 5000,
    responsibles: ['Diretoria'],
    activities: ['Futsal'],
  };
  let app: INestApplication<App>;
  let eventsService: Record<string, ReturnType<typeof vi.fn>>;

  beforeEach(async () => {
    eventsService = {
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

  it('CA-UC02-01: returns 200 with the transition summary and passes typed data', async () => {
    eventsService.definePlanning.mockResolvedValue({
      eventId,
      status: EventStatus.PLANNED,
      updatedAt: new Date('2026-12-01T12:00:00.000Z'),
      message: 'Planejamento do evento definido com sucesso.',
      internalNote: 'must not escape',
    });

    await request(app.getHttpServer())
      .put(`/events/${eventId}/planning`)
      .send({ ...body, status: 'published' })
      .expect(200)
      .expect(({ body: response }) => {
        expect(response).toEqual({
          eventId,
          status: EventStatus.PLANNED,
          updatedAt: '2026-12-01T12:00:00.000Z',
          message: 'Planejamento do evento definido com sucesso.',
        });
      });

    const [calledId, data] = eventsService.definePlanning.mock.calls[0];
    expect(calledId).toBe(eventId);
    expect(data.date).toBeInstanceOf(Date);
    expect(data.date.toISOString()).toBe(body.date);
    expect(data).toMatchObject({
      location: 'Ginásio UTFPR',
      budget: 5000,
      responsibles: ['Diretoria'],
      activities: ['Futsal'],
    });
    expect(data).not.toHaveProperty('status');
  });

  it('CA-UC02-04: missing fields reach the domain as null/empty (422 comes from the domain)', async () => {
    eventsService.definePlanning.mockRejectedValue(
      new EventPlanningMissingFieldsException(['date', 'budget']),
    );

    await request(app.getHttpServer())
      .put(`/events/${eventId}/planning`)
      .send({ location: 'Ginásio UTFPR', responsibles: ['D'], activities: ['F'] })
      .expect(422)
      .expect(({ body: response }) => {
        expect(response).toEqual({
          statusCode: 422,
          message: 'Event planning is missing information: date, budget.',
          missingFields: ['date', 'budget'],
        });
      });

    const [, data] = eventsService.definePlanning.mock.calls[0];
    expect(data).toMatchObject({ date: null, budget: null });
  });

  it.each([
    ['eventId not UUID', '/events/abc/planning', body],
    ['date not ISO-8601', `/events/${eventId}/planning`, { ...body, date: 'amanha' }],
    ['budget not a number', `/events/${eventId}/planning`, { ...body, budget: '5000' }],
    ['location not a string', `/events/${eventId}/planning`, { ...body, location: 10 }],
    ['responsibles not string[]', `/events/${eventId}/planning`, { ...body, responsibles: 'D' }],
    ['activities with non-string', `/events/${eventId}/planning`, { ...body, activities: [1] }],
  ])('CA-UC02-08: %s returns 400 without calling the service', async (_case, url, payload) => {
    await request(app.getHttpServer()).put(url).send(payload).expect(400);
    expect(eventsService.definePlanning).not.toHaveBeenCalled();
  });

  it.each([
    [new EventNotFoundException(), 404, { statusCode: 404, message: 'Event not found.' }],
    [
      new EventPlanningNotAllowedException(),
      409,
      {
        statusCode: 409,
        message:
          'Event planning can only be defined for events in planning or rescheduled status.',
      },
    ],
    [
      new EventInvalidBudgetException(),
      422,
      { statusCode: 422, message: 'Event budget must be a valid monetary amount.' },
    ],
    [
      new EventRescheduleRequiresNewDateException(),
      422,
      { statusCode: 422, message: 'A rescheduled event requires a new date.' },
    ],
    [new Error('db detail'), 500, { statusCode: 500, message: 'Internal server error' }],
  ])('CA-UC02-03/05/06/07/09: maps %s to %i', async (error, status, expected) => {
    eventsService.definePlanning.mockRejectedValue(error);

    await request(app.getHttpServer())
      .put(`/events/${eventId}/planning`)
      .send(body)
      .expect(status)
      .expect(({ body: response }) => expect(response).toEqual(expected));
  });
});
