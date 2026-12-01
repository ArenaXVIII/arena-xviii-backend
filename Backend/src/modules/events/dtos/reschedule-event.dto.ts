import { IsOptional, IsString } from 'class-validator';

// Formato na borda (400). Ausencia ou valor fora de clima/local e regra de dominio (422, FA03).
export class RescheduleEventDto {
  @IsOptional()
  @IsString()
  reason?: string | null;
}
