export class EventNotReadyToBeHeldException extends Error {
  constructor() {
    super('Only events in organization can be registered as held.');
    this.name = 'EventNotReadyToBeHeldException';
  }
}
