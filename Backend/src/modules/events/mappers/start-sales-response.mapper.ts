import type { StartSalesResponseDto } from '../dtos/start-sales-response.dto.js';

export function toStartSalesResponse(
  response: StartSalesResponseDto,
): StartSalesResponseDto {
  return {
    eventId: response.eventId,
    status: response.status,
    ticketPrice: response.ticketPrice,
    salesDeadline: response.salesDeadline,
    updatedAt: response.updatedAt,
    message: response.message,
  };
}
