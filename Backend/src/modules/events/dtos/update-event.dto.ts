import { IsNotEmpty, IsString } from 'class-validator';

// Mesma validacao do CreateEventDto (UC01), reaproveitada pelo UC28 (RN-UC28-01).
export class UpdateEventDto {
  @IsString()
  @IsNotEmpty()
  name!: string;
}
