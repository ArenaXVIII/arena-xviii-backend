import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { EventNotFoundException } from '../src/common/exceptions/event-not-found.exception.js';
import { EventNotPublishedException } from '../src/common/exceptions/event-not-published.exception.js';
import { EventsController } from '../src/modules/events/events.controller.js';
import { EventsExceptionFilter } from '../src/modules/events/events-exception.filter.js';
import { EventsService } from '../src/modules/events/services/events.service.js';

describe('Start Sales HTTP contract (UC04)', () => {
  const eventId = '00000000-0000-4000-8000-000000000004';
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

  it('CA-UC04-01: returns 200 with the transition summary only', async () => {
    eventsService.startSales.mockResolvedValue({
      eventId,
      status: EventStatus.IN_ORGANIZATION,
      updatedAt: new Date('2026-12-01T12:00:00.000Z'),
      message: 'Vendas/inscrições iniciadas com sucesso.',
      internalNote: 'must not escape',
    });

    await request(app.getHttpServer())
      .patch(`/events/${eventId}/start-sales`)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({
          eventId,
          status: EventStatus.IN_ORGANIZATION,
          updatedAt: '2026-12-01T12:00:00.000Z',
          message: 'Vendas/inscrições iniciadas com sucesso.',
        });
      });
    expect(eventsService.startSales).toHaveBeenCalledWith(eventId);
  });

  it('CA-UC04-04: returns 400 for a non-UUID identifier without calling the service', async () => {
    await request(app.getHttpServer()).patch('/events/abc/start-sales').expect(400);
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
    [new Error('db detail'), 500, { statusCode: 500, message: 'Internal server error' }],
  ])('CA-UC04-02/03/05: maps %s to %i', async (error, status, expected) => {
    eventsService.startSales.mockRejectedValue(error);

    await request(app.getHttpServer())
      .patch(`/events/${eventId}/start-sales`)
      .expect(status)
      .expect(({ body }) => expect(body).toEqual(expected));
  });
});
