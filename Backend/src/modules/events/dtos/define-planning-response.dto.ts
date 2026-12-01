import { EventStatus } from '../../../common/enum/event-status.enum.js';

export class DefinePlanningResponseDto {
  constructor(
    public readonly eventId: string,
    public readonly status: EventStatus,
    public readonly updatedAt: Date,
    public readonly message: string,
  ) {}
}
