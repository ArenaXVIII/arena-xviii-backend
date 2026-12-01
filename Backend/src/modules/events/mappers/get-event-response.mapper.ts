import type { Event } from '../entities/event.entity.js';
import { GetEventResponseDto } from '../dtos/get-event-response.dto.js';
import { EventDataInconsistencyException } from '../exceptions/event-data-inconsistency.exception.js';

export function toGetEventResponse(event: Event): GetEventResponseDto {
  if (event.date === null || event.location === null) {
    throw new EventDataInconsistencyException();
  }

  return new GetEventResponseDto(
    event.eventId,
    event.name,
    event.getStatus(),
    event.date.toISOString(),
    event.location,
  );
}
