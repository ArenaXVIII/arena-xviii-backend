import { Injectable } from '@nestjs/common';
import { Task } from '../entities/task.entity.js';
import type { ITasksRepository } from './tasks.repository.interface.js';

@Injectable()
export class InMemoryTasksRepository implements ITasksRepository {
  private readonly tasks = new Map<string, Task>();

  findById(taskId: string): Promise<Task | null> {
    const task = this.tasks.get(taskId);
    return Promise.resolve(task ? this.clone(task) : null);
  }

  save(task: Task): Promise<Task> {
    const saved = this.clone(task);
    this.tasks.set(saved.taskId, saved);
    return Promise.resolve(this.clone(saved));
  }

  async listByEventId(eventId: string): Promise<Task[]> {
    return [...this.tasks.values()]
      .filter((task) => task.eventId === eventId)
      .sort((left, right) => {
        const createdDifference =
          left.createdAt.getTime() - right.createdAt.getTime();
        return createdDifference || left.taskId.localeCompare(right.taskId);
      })
      .map((task) => this.clone(task));
  }

  private clone(task: Task): Task {
    return new Task(
      task.taskId,
      task.eventId,
      task.description,
      task.responsible,
      task.getStatus(),
      task.createdAt,
      task.getUpdatedAt(),
    );
  }
}
