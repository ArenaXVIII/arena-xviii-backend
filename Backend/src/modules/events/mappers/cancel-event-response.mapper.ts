import type { CancelEventResponseDto } from '../dtos/cancel-event-response.dto.js';

export function toCancelEventResponse(
  response: CancelEventResponseDto,
): CancelEventResponseDto {
  return {
    eventId: response.eventId,
    status: response.status,
    cancellationReason: response.cancellationReason,
    updatedAt: response.updatedAt,
    message: response.message,
  };
}
