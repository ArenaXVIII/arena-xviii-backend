export class EventDataInconsistencyException extends Error {
  constructor() {
    super('Event contains inconsistent data.');
    this.name = 'EventDataInconsistencyException';
  }
}
