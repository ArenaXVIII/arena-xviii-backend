import { randomUUID } from 'node:crypto';
import { TaskStatus } from '../../../common/enum/task-status.enum.js';
import { TaskAlreadyDoneException } from '../../../common/exceptions/task-already-done.exception.js';
import { TaskDescriptionRequiredException } from '../../../common/exceptions/task-description-required.exception.js';

export class Task {
  private status: TaskStatus;
  private updatedAt: Date;

  static create(
    eventId: string,
    description: string | null,
    responsible: string | null,
  ): Task {
    const normalizedDescription = description?.trim() ?? '';
    if (!normalizedDescription) {
      throw new TaskDescriptionRequiredException();
    }
    const normalizedResponsible = responsible?.trim() || null;
    const now = new Date();
    return new Task(
      randomUUID(),
      eventId,
      normalizedDescription,
      normalizedResponsible,
      TaskStatus.PENDING,
      now,
      now,
    );
  }

  constructor(
    public readonly taskId: string,
    public readonly eventId: string,
    public readonly description: string,
    public readonly responsible: string | null,
    status: TaskStatus,
    public readonly createdAt: Date,
    updatedAt: Date,
  ) {
    this.status = status;
    this.updatedAt = updatedAt;
  }

  getStatus(): TaskStatus {
    return this.status;
  }

  getUpdatedAt(): Date {
    return this.updatedAt;
  }

  complete(): void {
    if (this.status === TaskStatus.DONE) {
      throw new TaskAlreadyDoneException();
    }
    this.status = TaskStatus.DONE;
    this.updatedAt = new Date();
  }
}
