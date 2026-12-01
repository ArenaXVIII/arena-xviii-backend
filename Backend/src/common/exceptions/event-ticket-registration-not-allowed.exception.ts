export class EventTicketRegistrationNotAllowedException extends Error {
  constructor() {
    super('Only events with open ticket sales can accept tickets.');
    this.name = 'EventTicketRegistrationNotAllowedException';
  }
}
