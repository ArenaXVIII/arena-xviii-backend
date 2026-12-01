import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { EventsController } from '../src/modules/events/events.controller.js';
import { EventsExceptionFilter } from '../src/modules/events/events-exception.filter.js';
import { EventsService } from '../src/modules/events/services/events.service.js';

describe('Financial closing HTTP contract (UC11)', () => {
  const eventId = '00000000-0000-4000-8000-000000000011';
  let app: INestApplication<App>;
  let eventsService: Record<string, ReturnType<typeof vi.fn>>;

  beforeEach(async () => {
    eventsService = {
      closeEventFinancially: vi.fn(),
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

  afterEach(async () => app.close());

  it('CA-UC11-09: exposes only the financial closing fields', async () => {
    eventsService.closeEventFinancially.mockResolvedValue({
      eventId,
      status: EventStatus.CLOSED,
      ticketRevenue: 55,
      expensesTotal: 15.5,
      financialResult: 39.5,
      updatedAt: new Date('2026-12-01T12:30:00.000Z'),
      message: 'Fechamento financeiro realizado com sucesso.',
      internalNote: 'must not escape',
    });
    await request(app.getHttpServer())
      .post(`/events/${eventId}/financial-closing`)
      .send({ expensesTotal: 15.5 })
      .expect(200)
      .expect(({ body }) =>
        expect(body).toEqual({
          eventId,
          status: EventStatus.CLOSED,
          ticketRevenue: 55,
          expensesTotal: 15.5,
          financialResult: 39.5,
          updatedAt: '2026-12-01T12:30:00.000Z',
          message: 'Fechamento financeiro realizado com sucesso.',
        }),
      );
    expect(eventsService.closeEventFinancially).toHaveBeenCalledWith(
      eventId,
      15.5,
    );
  });

  it('CA-UC11-07: invalid event ID returns 400 without calling the service', async () => {
    await request(app.getHttpServer())
      .post('/events/not-a-uuid/financial-closing')
      .send({ expensesTotal: 1 })
      .expect(400);
    expect(eventsService.closeEventFinancially).not.toHaveBeenCalled();
  });

  it('CA-UC11-03: non-numeric expenses return 400 before the service', async () => {
    await request(app.getHttpServer())
      .post(`/events/${eventId}/financial-closing`)
      .send({ expensesTotal: '15' })
      .expect(400);
    expect(eventsService.closeEventFinancially).not.toHaveBeenCalled();
  });

  it('CA-UC11-08: persistence failures return a generic 500', async () => {
    eventsService.closeEventFinancially.mockRejectedValue(
      new Error('sensitive database detail'),
    );
    const response = await request(app.getHttpServer())
      .post(`/events/${eventId}/financial-closing`)
      .send({ expensesTotal: 1 })
      .expect(500);
    expect(JSON.stringify(response.body)).not.toContain(
      'sensitive database detail',
    );
  });
});
