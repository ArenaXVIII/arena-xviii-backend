export class EventNameChangeNotAllowedException extends Error {
  constructor() {
    super('Event name cannot be changed in the current status.');
    this.name = 'EventNameChangeNotAllowedException';
  }
}
