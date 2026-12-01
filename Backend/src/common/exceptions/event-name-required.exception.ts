export class EventNameRequiredException extends Error {
  constructor() {
    super('Event name is required and cannot be empty.');
    this.name = 'EventNameRequiredException';
  }
}
