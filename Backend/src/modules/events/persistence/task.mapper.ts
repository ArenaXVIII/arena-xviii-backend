import { Task } from '../entities/task.entity.js';
import { TaskOrmEntity } from './task.orm-entity.js';

export class TaskMapper {
  static toPersistence(task: Task): TaskOrmEntity {
    const entity = new TaskOrmEntity();
    entity.taskId = task.taskId;
    entity.eventId = task.eventId;
    entity.description = task.description;
    entity.responsible = task.responsible;
    entity.status = task.getStatus();
    entity.createdAt = task.createdAt;
    entity.updatedAt = task.getUpdatedAt();
    return entity;
  }

  static toDomain(entity: TaskOrmEntity): Task {
    return new Task(
      entity.taskId,
      entity.eventId,
      entity.description,
      entity.responsible,
      entity.status,
      entity.createdAt,
      entity.updatedAt,
    );
  }
}
