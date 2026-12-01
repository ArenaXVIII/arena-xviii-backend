import { EventStatus } from '../../../common/enum/event-status.enum.js';

export class FinancialClosingResponseDto {
  constructor(
    public readonly eventId: string,
    public readonly status: EventStatus,
    public readonly ticketRevenue: number,
    public readonly expensesTotal: number,
    public readonly financialResult: number,
    public readonly updatedAt: Date,
    public readonly message: string,
  ) {}
}
