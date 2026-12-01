export class EventNotPublishedException extends Error {
  constructor() {
    super('Only published events can start sales or registrations.');
    this.name = 'EventNotPublishedException';
  }
}
