import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { RescheduleReason } from '../../../common/enum/reschedule-reason.enum.js';

export class RescheduleEventResponseDto {
  constructor(
    public readonly eventId: string,
    public readonly status: EventStatus,
    public readonly rescheduleReason: RescheduleReason,
    public readonly updatedAt: Date,
    public readonly message: string,
  ) {}
}
