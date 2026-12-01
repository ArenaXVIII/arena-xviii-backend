export class EventTicketSalesClosedException extends Error {
  constructor() {
    super('Ticket sales deadline has passed.');
    this.name = 'EventTicketSalesClosedException';
  }
}
