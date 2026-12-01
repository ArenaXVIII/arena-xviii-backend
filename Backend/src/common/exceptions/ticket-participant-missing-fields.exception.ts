export class TicketParticipantMissingFieldsException extends Error {
  constructor(public readonly missingFields: string[]) {
    super(`Ticket participant fields are required: ${missingFields.join(', ')}.`);
    this.name = 'TicketParticipantMissingFieldsException';
  }
}
