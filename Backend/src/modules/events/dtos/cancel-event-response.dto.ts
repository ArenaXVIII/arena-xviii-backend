import { CancellationReason } from '../../../common/enum/cancellation-reason.enum.js';
import { EventStatus } from '../../../common/enum/event-status.enum.js';

export class CancelEventResponseDto {
  constructor(
    public readonly eventId: string,
    public readonly status: EventStatus,
    public readonly cancellationReason: CancellationReason,
    public readonly updatedAt: Date,
    public readonly message: string,
  ) {}
}
