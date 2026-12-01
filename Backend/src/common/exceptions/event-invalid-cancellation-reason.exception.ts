export class EventInvalidCancellationReasonException extends Error {
  constructor() {
    super(
      'Cancellation reason is required and must be budget, venue, insufficient_sales or supplier.',
    );
    this.name = 'EventInvalidCancellationReasonException';
  }
}
