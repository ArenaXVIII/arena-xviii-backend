import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { EventTasksNotAllowedException } from '../../../common/exceptions/event-tasks-not-allowed.exception.js';
import { EventNotFoundException } from '../../../common/exceptions/event-not-found.exception.js';
import { TaskStatus } from '../../../common/enum/task-status.enum.js';
import { Event } from '../entities/event.entity.js';
import { Task } from '../entities/task.entity.js';
import { EventsService } from './events.service.js';

describe('Event tasks service (UC07)', () => {
  const eventId = '00000000-0000-4000-8000-000000000007';
  const taskId = '00000000-0000-4000-8000-000000000071';
  const makeEvent = (status = EventStatus.IN_ORGANIZATION) =>
    new Event(eventId, 'Arena XVIII', status);
  const makeTask = () =>
    new Task(
      taskId,
      eventId,
      'Reservar ginasio',
      null,
      TaskStatus.PENDING,
      new Date('2026-12-01T12:00:00.000Z'),
      new Date('2026-12-01T12:00:00.000Z'),
    );
  const serviceWith = (event: Event | null, task: Task | null = makeTask()) => {
    const eventRepository = { findEventById: vi.fn().mockResolvedValue(event) };
    const tasksRepository = {
      findById: vi.fn().mockResolvedValue(task),
      save: vi.fn(async (value: Task) => value),
      listByEventId: vi.fn().mockResolvedValue(task ? [task] : []),
    };
    return {
      service: new EventsService(eventRepository as never, undefined, tasksRepository as never),
      eventRepository,
      tasksRepository,
    };
  };

  it('CA-UC07-01: creates and persists a task', async () => {
    const { service, tasksRepository } = serviceWith(makeEvent());
    const result = await service.createTask(eventId, {
      description: 'Reservar ginasio',
      responsible: null,
    });
    expect(result.status).toBe(TaskStatus.PENDING);
    expect(tasksRepository.save).toHaveBeenCalledOnce();
  });

  it('CA-UC07-05: lists tasks for an eligible event', async () => {
    const { service, tasksRepository } = serviceWith(makeEvent());
    const result = await service.listTasks(eventId);
    expect(result).toHaveLength(1);
    expect(tasksRepository.listByEventId).toHaveBeenCalledWith(eventId);
  });

  it('CA-UC07-06: completes and persists a task', async () => {
    const { service, tasksRepository } = serviceWith(makeEvent());
    const result = await service.completeTask(eventId, taskId);
    expect(result.status).toBe(TaskStatus.DONE);
    expect(tasksRepository.save).toHaveBeenCalledOnce();
  });

  it('CA-UC07-02: rejects a missing event', async () => {
    const { service, tasksRepository } = serviceWith(null);
    await expect(service.listTasks(eventId)).rejects.toBeInstanceOf(
      EventNotFoundException,
    );
    expect(tasksRepository.listByEventId).not.toHaveBeenCalled();
  });

  it('CA-UC07-03: rejects task operations for other event states', async () => {
    const { service, tasksRepository } = serviceWith(makeEvent(EventStatus.HELD));
    await expect(service.listTasks(eventId)).rejects.toBeInstanceOf(
      EventTasksNotAllowedException,
    );
    expect(tasksRepository.listByEventId).not.toHaveBeenCalled();
  });
});
