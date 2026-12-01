export class EventInvalidFinancialAmountException extends Error {
  constructor() {
    super('Os valores financeiros devem ser nao negativos e ter no maximo duas casas decimais.');
  }
}
