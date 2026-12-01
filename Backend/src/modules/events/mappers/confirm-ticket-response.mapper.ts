import { ConfirmTicketResponseDto } from '../dtos/confirm-ticket-response.dto.js';

export function toConfirmTicketResponse(dto: ConfirmTicketResponseDto) {
  return {
    ticketId: dto.ticketId,
    eventId: dto.eventId,
    name: dto.name,
    email: dto.email,
    status: dto.status,
    paymentAmount: dto.paymentAmount,
    updatedAt: dto.updatedAt,
    message: dto.message,
  };
}
