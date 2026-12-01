import { IsISO8601, IsNumber, IsOptional } from 'class-validator';

// Formato validado na borda (400). Ausencia e regras de negocio sao do dominio (422).
export class StartSalesDto {
  @IsOptional()
  @IsNumber()
  ticketPrice?: number | null;

  @IsOptional()
  @IsISO8601({ strict: true })
  salesDeadline?: string | null;
}
