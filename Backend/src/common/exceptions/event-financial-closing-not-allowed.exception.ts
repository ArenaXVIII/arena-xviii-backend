export class EventFinancialClosingNotAllowedException extends Error {
  constructor() {
    super('Somente eventos realizados podem ser encerrados financeiramente.');
  }
}
