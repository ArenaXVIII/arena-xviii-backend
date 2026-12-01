import type { StartSalesResponseDto } from '../dtos/start-sales-response.dto.js';

export function toStartSalesResponse(
  response: StartSalesResponseDto,
): StartSalesResponseDto {
  return {
    eventId: response.eventId,
    status: response.status,
    updatedAt: response.updatedAt,
    message: response.message,
  };
}
