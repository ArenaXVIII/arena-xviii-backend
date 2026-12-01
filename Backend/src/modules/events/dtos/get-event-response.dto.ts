import { EventStatus } from '../../../common/enum/event-status.enum.js';

export class GetEventResponseDto {
  constructor(
    public readonly eventId: string,
    public readonly name: string,
    public readonly status: EventStatus,
    public readonly date: string,
    public readonly location: string,
  ) {}
}
