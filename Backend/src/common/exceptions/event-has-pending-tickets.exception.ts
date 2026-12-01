export class EventHasPendingTicketsException extends Error {
  constructor(public readonly pendingCount: number) {
    super('O fechamento nao pode prosseguir enquanto houver ingressos pendentes.');
  }
}
