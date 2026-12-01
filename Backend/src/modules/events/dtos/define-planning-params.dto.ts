import { IsUUID } from 'class-validator';

export class DefinePlanningParamsDto {
  @IsUUID()
  eventId!: string;
}
