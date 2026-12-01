export class EventInvalidRescheduleReasonException extends Error {
  constructor() {
    super('Reschedule reason is required and must be weather or venue.');
    this.name = 'EventInvalidRescheduleReasonException';
  }
}
