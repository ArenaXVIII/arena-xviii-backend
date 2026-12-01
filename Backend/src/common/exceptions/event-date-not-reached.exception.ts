export class EventDateNotReachedException extends Error {
  constructor() {
    super('Event date has not been reached.');
    this.name = 'EventDateNotReachedException';
  }
}
