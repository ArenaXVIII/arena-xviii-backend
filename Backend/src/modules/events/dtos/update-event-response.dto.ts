import { EventStatus } from '../../../common/enum/event-status.enum.js';

export class UpdateEventResponseDto {
  constructor(
    public readonly eventId: string,
    public readonly name: string,
    public readonly status: EventStatus,
    public readonly date: string | null,
    public readonly location: string | null,
  ) {}
}
