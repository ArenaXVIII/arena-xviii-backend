export class EventListingDataInconsistencyException extends Error {
  constructor() {
    super('Event listing contains inconsistent data.');
    this.name = 'EventListingDataInconsistencyException';
  }
}
