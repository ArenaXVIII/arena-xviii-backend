import { TicketStatus } from '../../../common/enum/ticket-status.enum.js';

export class RegisterTicketResponseDto {
  constructor(
    public readonly ticketId: string,
    public readonly eventId: string,
    public readonly name: string,
    public readonly email: string,
    public readonly status: TicketStatus,
    public readonly createdAt: Date,
    public readonly message: string,
  ) {}
}
