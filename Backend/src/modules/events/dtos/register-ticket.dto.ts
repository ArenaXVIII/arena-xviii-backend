import { IsEmail, IsOptional, IsString } from 'class-validator';

export class RegisterTicketDto {
  @IsOptional()
  @IsString()
  name?: string | null;

  @IsOptional()
  @IsEmail()
  email?: string | null;
}
