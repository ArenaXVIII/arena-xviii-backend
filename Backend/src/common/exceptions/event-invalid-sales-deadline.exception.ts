export class EventInvalidSalesDeadlineException extends Error {
  constructor() {
    super('Sales deadline must be in the future and not after the event date.');
    this.name = 'EventInvalidSalesDeadlineException';
  }
}
