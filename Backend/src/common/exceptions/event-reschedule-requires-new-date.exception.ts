export class EventRescheduleRequiresNewDateException extends Error {
  constructor() {
    super('A rescheduled event requires a new date.');
    this.name = 'EventRescheduleRequiresNewDateException';
  }
}
