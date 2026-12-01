import { TicketStatus } from '../../../common/enum/ticket-status.enum.js';

export class ConfirmTicketResponseDto {
  constructor(
    public readonly ticketId: string,
    public readonly eventId: string,
    public readonly name: string,
    public readonly email: string,
    public readonly status: TicketStatus,
    public readonly paymentAmount: number | null,
    public readonly updatedAt: Date,
    public readonly message: string,
  ) {}
}
