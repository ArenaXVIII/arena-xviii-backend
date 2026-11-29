import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { Event } from '../src/modules/events/entities/event.entity.js';
import { EventsController } from '../src/modules/events/events.controller.js';
import { EventsService } from '../src/modules/events/services/events.service.js';

describe('List Events HTTP contract', () => {
  let app: INestApplication<App>;
  let eventsService: {
    listEvents: ReturnType<typeof vi.fn>;
    publishEvent: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    const event = new Event(
      '00000000-0000-4000-8000-000000000001',
      'Arena XVIII',
      EventStatus.PUBLISHED,
      new Date('2026-11-24T18:00:00.000Z'),
      'UTFPR Medianeira',
    );
    eventsService = {
      listEvents: vi.fn().mockResolvedValue({
        items: [event],
        page: 2,
        limit: 5,
        total: 1,
        internalNote: 'must not escape',
      }),
      publishEvent: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [EventsController],
      providers: [{ provide: EventsService, useValue: eventsService }],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('transforms query parameters and returns the exact public response shape', async () => {
    await request(app.getHttpServer())
      .get('/events?page=2&limit=5&name=%20Arena%20&campoExtra=hidden')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({
          items: [
            {
              eventId: '00000000-0000-4000-8000-000000000001',
              name: 'Arena XVIII',
              status: EventStatus.PUBLISHED,
              date: '2026-11-24T18:00:00.000Z',
              location: 'UTFPR Medianeira',
            },
          ],
          page: 2,
          limit: 5,
          total: 1,
        });
      });

    expect(eventsService.listEvents).toHaveBeenCalledWith({
      page: 2,
      limit: 5,
      name: ' Arena ',
    });
  });

  it.each([
    '/events?page=not-a-number',
    '/events?page=0',
    '/events?limit=101',
    '/events?limit=1.5',
  ])('rejects invalid query parameters before calling the service: %s', async (url) => {
    await request(app.getHttpServer()).get(url).expect(400);

    expect(eventsService.listEvents).not.toHaveBeenCalled();
  });

  it('returns a generic 500 when the listing service fails', async () => {
    eventsService.listEvents.mockRejectedValueOnce(
      new Error('private persistence details'),
    );

    await request(app.getHttpServer())
      .get('/events')
      .expect(500)
      .expect(({ body }) => {
        expect(body).toEqual({
          statusCode: 500,
          message: 'Internal server error',
        });
        expect(JSON.stringify(body)).not.toContain('private persistence details');
      });
  });
});
