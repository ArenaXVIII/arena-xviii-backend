import { EventStatus } from '../../../common/enum/event-status.enum.js';

export class StartSalesResponseDto {
  constructor(
    public readonly eventId: string,
    public readonly status: EventStatus,
    public readonly ticketPrice: number,
    public readonly salesDeadline: Date,
    public readonly updatedAt: Date,
    public readonly message: string,
  ) {}
}
