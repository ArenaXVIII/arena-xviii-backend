export class TicketNotFoundException extends Error {
  constructor() {
    super('Ingresso nao encontrado.');
  }
}
