export class EventFinancialClosingMissingFieldsException extends Error {
  constructor(public readonly missingFields: string[]) {
    super('Dados obrigatorios do fechamento financeiro ausentes.');
  }
}
