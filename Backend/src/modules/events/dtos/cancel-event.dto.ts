import { IsOptional, IsString } from 'class-validator';

// Formato na borda (400). Ausencia ou valor fora da RN06 e regra de dominio (422, FA03).
export class CancelEventDto {
  @IsOptional()
  @IsString()
  reason?: string | null;
}
