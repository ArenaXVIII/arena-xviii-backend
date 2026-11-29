import { EventListingDataInconsistencyException } from '../exceptions/event-listing-data-inconsistency.exception.js';
import type { EventListingPage } from '../repositories/events.repository.interface.js';
import {
  ListEventsItemResponseDto,
  ListEventsResponseDto,
} from '../dtos/list-events-response.dto.js';

export function toListEventsResponse(
  page: EventListingPage,
): ListEventsResponseDto {
  const items = page.items.map((event) => {
    if (event.date === null || event.location === null) {
      throw new EventListingDataInconsistencyException();
    }

    return new ListEventsItemResponseDto(
      event.eventId,
      event.name,
      event.getStatus(),
      event.date.toISOString(),
      event.location,
    );
  });

  return new ListEventsResponseDto(items, page.page, page.limit, page.total);
}
