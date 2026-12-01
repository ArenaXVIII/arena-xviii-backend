import {
  IsArray,
  IsISO8601,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

// Formato validado na borda (400). Ausencia e regras de negocio sao do dominio (422).
export class DefinePlanningDto {
  @IsOptional()
  @IsISO8601({ strict: true })
  date?: string | null;

  @IsOptional()
  @IsString()
  location?: string | null;

  @IsOptional()
  @IsNumber()
  budget?: number | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  responsibles?: string[] | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  activities?: string[] | null;
}
