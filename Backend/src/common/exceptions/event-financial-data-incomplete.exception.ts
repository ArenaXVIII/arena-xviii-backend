export class EventFinancialDataIncompleteException extends Error {
  constructor() {
    super('Os dados financeiros dos ingressos confirmados estao incompletos.');
  }
}
