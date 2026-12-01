import type { Event } from '../entities/event.entity.js';
import { UpdateEventResponseDto } from '../dtos/update-event-response.dto.js';

export function toUpdateEventResponse(event: Event): UpdateEventResponseDto {
  return new UpdateEventResponseDto(
    event.eventId,
    event.name,
    event.getStatus(),
    event.date ? event.date.toISOString() : null,
    event.location,
  );
}
