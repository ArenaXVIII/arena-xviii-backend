import { TaskStatus } from '../../../common/enum/task-status.enum.js';
import { Task } from '../entities/task.entity.js';
import { InMemoryTasksRepository } from './in-memory-tasks.repository.js';

describe('InMemoryTasksRepository', () => {
  it('lists only event tasks in stable creation order', async () => {
    const repository = new InMemoryTasksRepository();
    const first = new Task(
      '00000000-0000-4000-8000-000000000073',
      '00000000-0000-4000-8000-000000000007',
      'First',
      null,
      TaskStatus.PENDING,
      new Date('2026-12-01T12:00:00.000Z'),
      new Date('2026-12-01T12:00:00.000Z'),
    );
    const earlier = new Task(
      '00000000-0000-4000-8000-000000000072',
      '00000000-0000-4000-8000-000000000007',
      'Earlier',
      null,
      TaskStatus.PENDING,
      new Date('2026-12-01T11:00:00.000Z'),
      new Date('2026-12-01T11:00:00.000Z'),
    );
    const otherEvent = new Task(
      '00000000-0000-4000-8000-000000000074',
      '00000000-0000-4000-8000-000000000008',
      'Other event',
      null,
      TaskStatus.PENDING,
      new Date('2026-12-01T10:00:00.000Z'),
      new Date('2026-12-01T10:00:00.000Z'),
    );
    await repository.save(first);
    await repository.save(otherEvent);
    await repository.save(earlier);

    await expect(
      repository.listByEventId('00000000-0000-4000-8000-000000000007'),
    ).resolves.toEqual([earlier, first]);
  });
});
