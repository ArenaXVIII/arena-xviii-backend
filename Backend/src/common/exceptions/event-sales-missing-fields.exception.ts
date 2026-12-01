export class EventSalesMissingFieldsException extends Error {
  constructor(public readonly missingFields: string[]) {
    super(`Ticket sales are missing information: ${missingFields.join(', ')}.`);
    this.name = 'EventSalesMissingFieldsException';
  }
}
