import { Task } from '../entities/task.entity.js';

export const TASKS_REPOSITORY = 'TASKS_REPOSITORY';

export interface ITasksRepository {
  findById(taskId: string): Promise<Task | null>;
  save(task: Task): Promise<Task>;
  listByEventId(eventId: string): Promise<Task[]>;
}
