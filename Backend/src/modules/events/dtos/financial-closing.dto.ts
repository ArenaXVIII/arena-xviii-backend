import { IsNumber, IsOptional } from 'class-validator';

export class FinancialClosingDto {
  @IsOptional()
  @IsNumber()
  expensesTotal?: number | null;
}
