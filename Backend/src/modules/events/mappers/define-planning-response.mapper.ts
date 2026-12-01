import type { DefinePlanningResponseDto } from '../dtos/define-planning-response.dto.js';

export function toDefinePlanningResponse(
  response: DefinePlanningResponseDto,
): DefinePlanningResponseDto {
  return {
    eventId: response.eventId,
    status: response.status,
    updatedAt: response.updatedAt,
    message: response.message,
  };
}
