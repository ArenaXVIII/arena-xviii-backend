import type { RegisterTicketResponseDto } from '../dtos/register-ticket-response.dto.js';

export function toRegisterTicketResponse(
  response: RegisterTicketResponseDto,
): RegisterTicketResponseDto {
  return {
    ticketId: response.ticketId,
    eventId: response.eventId,
    name: response.name,
    email: response.email,
    status: response.status,
    createdAt: response.createdAt,
    message: response.message,
  };
}
