import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { EventTasksNotAllowedException } from '../../../common/exceptions/event-tasks-not-allowed.exception.js';
import { TaskDescriptionRequiredException } from '../../../common/exceptions/task-description-required.exception.js';
import { TaskAlreadyDoneException } from '../../../common/exceptions/task-already-done.exception.js';
import { TaskStatus } from '../../../common/enum/task-status.enum.js';
import { Event } from './event.entity.js';
import { Task } from './task.entity.js';

describe('Event tasks (UC07)', () => {
  const eventId = '00000000-0000-4000-8000-000000000007';
  const makeEvent = (status: EventStatus) =>
    new Event(eventId, 'Arena XVIII', status);

  it('CA-UC07-01: creates a pending task with optional responsible', () => {
    const task = Task.create(eventId, '  Reservar ginasio  ', '  Ana  ');
    expect(task.eventId).toBe(eventId);
    expect(task.description).toBe('Reservar ginasio');
    expect(task.responsible).toBe('Ana');
    expect(task.getStatus()).toBe(TaskStatus.PENDING);

    const unassigned = Task.create(eventId, 'Comprar material', null);
    expect(unassigned.responsible).toBeNull();
  });

  it.each([null, '', '   '])(
    'CA-UC07-04: rejects missing or blank descriptions',
    (description) => {
      expect(() => Task.create(eventId, description, null)).toThrow(
        TaskDescriptionRequiredException,
      );
    },
  );

  it('CA-UC07-06/08: completes pending task and rejects repeated completion', () => {
    const task = Task.create(eventId, 'Preparar quadra', null);
    task.complete();
    expect(task.getStatus()).toBe(TaskStatus.DONE);
    const updatedAt = task.getUpdatedAt();
    expect(() => task.complete()).toThrow(TaskAlreadyDoneException);
    expect(task.getUpdatedAt()).toBe(updatedAt);
  });

  it('CA-UC07-03: only allows tasks while event is in organization', () => {
    expect(() => makeEvent(EventStatus.HELD).assertTasksAllowed()).toThrow(
      EventTasksNotAllowedException,
    );
    expect(() =>
      makeEvent(EventStatus.IN_ORGANIZATION).assertTasksAllowed(),
    ).not.toThrow();
  });
});
