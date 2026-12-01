export class EventPlanningNotAllowedException extends Error {
  constructor() {
    super(
      'Event planning can only be defined for events in planning or rescheduled status.',
    );
    this.name = 'EventPlanningNotAllowedException';
  }
}
