export class TicketAlreadyConfirmedException extends Error {
  constructor() {
    super('O ingresso ja esta confirmado.');
  }
}
