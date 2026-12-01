import { TaskStatus } from '../../../common/enum/task-status.enum.js';

export class TaskResponseDto {
  constructor(
    public readonly taskId: string,
    public readonly eventId: string,
    public readonly description: string,
    public readonly responsible: string | null,
    public readonly status: TaskStatus,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}
}
