import { IsUUID } from 'class-validator';

export class GetEventParamsDto {
  @IsUUID()
  eventId!: string;
}
