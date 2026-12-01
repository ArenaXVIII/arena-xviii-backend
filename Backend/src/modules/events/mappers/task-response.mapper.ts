import { TaskResponseDto } from '../dtos/task-response.dto.js';

export function toTaskResponse(dto: TaskResponseDto) {
  return {
    taskId: dto.taskId,
    eventId: dto.eventId,
    description: dto.description,
    responsible: dto.responsible,
    status: dto.status,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  };
}
