import { FinancialClosingResponseDto } from '../dtos/financial-closing-response.dto.js';

export function toFinancialClosingResponse(dto: FinancialClosingResponseDto) {
  return {
    eventId: dto.eventId,
    status: dto.status,
    ticketRevenue: dto.ticketRevenue,
    expensesTotal: dto.expensesTotal,
    financialResult: dto.financialResult,
    updatedAt: dto.updatedAt,
    message: dto.message,
  };
}
