import { EventStatus } from '../../../common/enum/event-status.enum.js';

export class ListEventsItemResponseDto {
  constructor(
    public readonly eventId: string,
    public readonly name: string,
    public readonly status: EventStatus,
    public readonly date: string,
    public readonly location: string,
  ) {}
}

export class ListEventsResponseDto {
  constructor(
    public readonly items: ListEventsItemResponseDto[],
    public readonly page: number,
    public readonly limit: number,
    public readonly total: number,
  ) {}
}
