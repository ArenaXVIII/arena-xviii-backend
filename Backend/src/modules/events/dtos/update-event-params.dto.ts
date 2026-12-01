import { IsUUID } from 'class-validator';

export class UpdateEventParamsDto {
  @IsUUID()
  eventId!: string;
}
