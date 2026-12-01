import { IsUUID } from 'class-validator';

export class TicketIdParamsDto {
  @IsUUID()
  ticketId!: string;
}
