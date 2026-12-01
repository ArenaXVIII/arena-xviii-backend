export class EventNotInOrganizationException extends Error {
  constructor() {
    super('Only events in organization can be rescheduled.');
    this.name = 'EventNotInOrganizationException';
  }
}
