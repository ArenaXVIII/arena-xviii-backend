export class EventPlanningMissingFieldsException extends Error {
  constructor(public readonly missingFields: string[]) {
    super(`Event planning is missing information: ${missingFields.join(', ')}.`);
    this.name = 'EventPlanningMissingFieldsException';
  }
}
