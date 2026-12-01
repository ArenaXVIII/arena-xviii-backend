import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { TaskStatus } from '../src/common/enum/task-status.enum.js';
import { AppModule } from '../src/app.module.js';
import { InMemoryTasksRepository } from '../src/modules/events/repositories/in-memory-tasks.repository.js';

const planning = (date: Date) => ({
  date: date.toISOString(),
  location: 'Ginasio UTFPR',
  budget: 5000,
  responsibles: ['Diretoria'],
  activities: ['Futsal'],
});

describe('Event tasks API (e2e, UC07)', () => {
  let app: INestApplication<App>;
  let tasksRepository: InMemoryTasksRepository;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    tasksRepository = app.get(InMemoryTasksRepository);
  });

  afterEach(async () => app.close());

  const createOrganizingEvent = async (): Promise<string> => {
    const server = app.getHttpServer();
    const response = await request(server)
      .post('/events')
      .send({ name: 'Arena XVIII' })
      .expect(201);
    const eventId = response.body.eventId as string;
    await request(server)
      .put(`/events/${eventId}/planning`)
      .send(planning(new Date(Date.now() + 2 * 86400000)))
      .expect(200);
    await request(server).patch(`/events/${eventId}/publish`).expect(200);
    await request(server)
      .patch(`/events/${eventId}/start-sales`)
      .send({
        ticketPrice: 25,
        salesDeadline: new Date(Date.now() + 86400000).toISOString(),
      })
      .expect(200);
    return eventId;
  };

  it('CA-UC07-01/05/06: creates, lists and completes a task', async () => {
    const server = app.getHttpServer();
    const eventId = await createOrganizingEvent();
    const created = await request(server)
      .post(`/events/${eventId}/tasks`)
      .send({ description: 'Reservar ginasio', responsible: 'Ana' })
      .expect(201);

    expect(created.body.status).toBe(TaskStatus.PENDING);
    const taskId = created.body.taskId as string;
    const list = await request(server).get(`/events/${eventId}/tasks`).expect(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].taskId).toBe(taskId);

    const completed = await request(server)
      .patch(`/events/${eventId}/tasks/${taskId}/done`)
      .expect(200);
    expect(completed.body.status).toBe(TaskStatus.DONE);
    expect((await tasksRepository.findById(taskId))?.getStatus()).toBe(
      TaskStatus.DONE,
    );
  });

  it('CA-UC07-04: rejects missing description without creating a task', async () => {
    const eventId = await createOrganizingEvent();
    await request(app.getHttpServer())
      .post(`/events/${eventId}/tasks`)
      .send({})
      .expect(422);
    expect(await tasksRepository.listByEventId(eventId)).toHaveLength(0);
  });

  it('CA-UC07-03: rejects create, list and completion outside organization', async () => {
    const server = app.getHttpServer();
    const created = await request(server)
      .post('/events')
      .send({ name: 'Evento em planejamento' })
      .expect(201);
    const eventId = created.body.eventId as string;
    await request(server)
      .post(`/events/${eventId}/tasks`)
      .send({ description: 'Tarefa' })
      .expect(409);
    await request(server).get(`/events/${eventId}/tasks`).expect(409);
    await request(server)
      .patch(
        `/events/${eventId}/tasks/00000000-0000-4000-8000-000000000071/done`,
      )
      .expect(409);
    expect(await tasksRepository.listByEventId(eventId)).toHaveLength(0);
  });
});
