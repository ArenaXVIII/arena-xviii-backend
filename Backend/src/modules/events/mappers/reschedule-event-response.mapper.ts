import type { RescheduleEventResponseDto } from '../dtos/reschedule-event-response.dto.js';

export function toRescheduleEventResponse(
  response: RescheduleEventResponseDto,
): RescheduleEventResponseDto {
  return {
    eventId: response.eventId,
    status: response.status,
    rescheduleReason: response.rescheduleReason,
    updatedAt: response.updatedAt,
    message: response.message,
  };
}
