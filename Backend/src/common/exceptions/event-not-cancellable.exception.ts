export class EventNotCancellableException extends Error {
  constructor() {
    super('Only events in organization can be cancelled.');
    this.name = 'EventNotCancellableException';
  }
}
