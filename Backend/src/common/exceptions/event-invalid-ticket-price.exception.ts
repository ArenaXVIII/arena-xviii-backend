export class EventInvalidTicketPriceException extends Error {
  constructor() {
    super('Ticket price must be a valid monetary amount.');
    this.name = 'EventInvalidTicketPriceException';
  }
}
