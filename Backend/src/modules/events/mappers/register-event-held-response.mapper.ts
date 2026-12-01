import type { RegisterEventHeldResponseDto } from '../dtos/register-event-held-response.dto.js';

export function toRegisterEventHeldResponse(
  response: RegisterEventHeldResponseDto,
): RegisterEventHeldResponseDto {
  return {
    eventId: response.eventId,
    status: response.status,
    updatedAt: response.updatedAt,
    message: response.message,
  };
}
