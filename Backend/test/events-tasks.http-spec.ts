import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { TaskStatus } from '../src/common/enum/task-status.enum.js';
import { EventsController } from '../src/modules/events/events.controller.js';
import { EventsExceptionFilter } from '../src/modules/events/events-exception.filter.js';
import { EventsService } from '../src/modules/events/services/events.service.js';

describe('Event tasks HTTP contract (UC07)', () => {
  const eventId = '00000000-0000-4000-8000-000000000007';
  const taskId = '00000000-0000-4000-8000-000000000071';
  let app: INestApplication<App>;
  let eventsService: Record<string, ReturnType<typeof vi.fn>>;

  beforeEach(async () => {
    eventsService = {
      createTask: vi.fn(),
      listTasks: vi.fn(),
      completeTask: vi.fn(),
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

  it('CA-UC07-01/09: creates a task and exposes only public fields', async () => {
    eventsService.createTask.mockResolvedValue({
      taskId,
      eventId,
      description: 'Reservar ginasio',
      responsible: 'Ana',
      status: TaskStatus.PENDING,
      createdAt: new Date('2026-12-01T12:00:00.000Z'),
      updatedAt: new Date('2026-12-01T12:00:00.000Z'),
      internalNote: 'must not escape',
    });
    await request(app.getHttpServer())
      .post(`/events/${eventId}/tasks`)
      .send({ description: 'Reservar ginasio', responsible: 'Ana' })
      .expect(201)
      .expect(({ body }) =>
        expect(body).toEqual({
          taskId,
          eventId,
          description: 'Reservar ginasio',
          responsible: 'Ana',
          status: TaskStatus.PENDING,
          createdAt: '2026-12-01T12:00:00.000Z',
          updatedAt: '2026-12-01T12:00:00.000Z',
        }),
      );
  });

  it('CA-UC07-05: lists tasks', async () => {
    eventsService.listTasks.mockResolvedValue([]);
    await request(app.getHttpServer()).get(`/events/${eventId}/tasks`).expect(200, []);
  });

  it('CA-UC07-06: completes a task', async () => {
    eventsService.completeTask.mockResolvedValue({
      taskId,
      eventId,
      description: 'Reservar ginasio',
      responsible: null,
      status: TaskStatus.DONE,
      createdAt: new Date('2026-12-01T12:00:00.000Z'),
      updatedAt: new Date('2026-12-01T12:30:00.000Z'),
      internalNote: 'must not escape',
    });
    await request(app.getHttpServer())
      .patch(`/events/${eventId}/tasks/${taskId}/done`)
      .expect(200)
      .expect(({ body }) => {
        expect(body.status).toBe(TaskStatus.DONE);
        expect(body.internalNote).toBeUndefined();
      });
  });

  it('CA-UC07-09: invalid IDs return 400 before calling the service', async () => {
    await request(app.getHttpServer())
      .get('/events/not-a-uuid/tasks')
      .expect(400);
    expect(eventsService.listTasks).not.toHaveBeenCalled();
  });

  it('CA-UC07-09: invalid task ID returns 400 before calling the service', async () => {
    await request(app.getHttpServer())
      .patch(`/events/${eventId}/tasks/not-a-uuid/done`)
      .expect(400);
    expect(eventsService.completeTask).not.toHaveBeenCalled();
  });

  it('CA-UC07-10: returns a generic 500 when persistence fails', async () => {
    eventsService.createTask.mockRejectedValue(
      new Error('sensitive database detail'),
    );
    const response = await request(app.getHttpServer())
      .post(`/events/${eventId}/tasks`)
      .send({ description: 'Reservar ginasio' })
      .expect(500);
    expect(JSON.stringify(response.body)).not.toContain(
      'sensitive database detail',
    );
  });
});
