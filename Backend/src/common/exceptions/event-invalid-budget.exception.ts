export class EventInvalidBudgetException extends Error {
  constructor() {
    super('Event budget must be a valid monetary amount.');
    this.name = 'EventInvalidBudgetException';
  }
}
