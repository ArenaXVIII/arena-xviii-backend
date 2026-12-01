import { CancellationReason } from '../../../common/enum/cancellation-reason.enum.js';
import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { RescheduleReason } from '../../../common/enum/reschedule-reason.enum.js';
import { EventInvalidCancellationReasonException } from '../../../common/exceptions/event-invalid-cancellation-reason.exception.js';
import { EventNotCancellableException } from '../../../common/exceptions/event-not-cancellable.exception.js';
import { Event } from './event.entity.js';

describe('Event.cancel (UC09)', () => {
  const stamp = new Date('2026-01-01T00:00:00.000Z');
  const make = (status: EventStatus) =>
    new Event(
      '00000000-0000-4000-8000-000000000009',
      'Arena XVIII',
      status,
      new Date('2099-06-01T18:00:00.000Z'),
      'Ginásio UTFPR',
      5000,
      ['Diretoria'],
      ['Futsal'],
      stamp,
      stamp,
      null,
      25,
      new Date('2099-05-31T23:59:00.000Z'),
    );
  const expectUnchanged = (event: Event, status: EventStatus) => {
    expect(event.getStatus()).toBe(status);
    expect(event.cancellationReason).toBeNull();
    expect(event.getUpdatedAt()).toBe(stamp);
  };

  it.each(Object.values(CancellationReason))(
    'CA-UC09-01: in_organization event is cancelled for %s',
    (reason) => {
      const event = make(EventStatus.IN_ORGANIZATION);

      event.cancel(reason);

      expect(event.getStatus()).toBe(EventStatus.CANCELLED);
      expect(event.cancellationReason).toBe(reason);
      expect(event.getUpdatedAt().getTime()).toBeGreaterThan(stamp.getTime());
      expect(event.ticketPrice).toBe(25);
    },
  );

  it.each([
    EventStatus.PLANNING,
    EventStatus.PLANNED,
    EventStatus.PUBLISHED,
    EventStatus.RESCHEDULED,
    EventStatus.CANCELLED,
    EventStatus.HELD,
    EventStatus.CLOSED,
  ])('CA-UC09-02: %s events are rejected without changes', (status) => {
    const event = make(status);

    expect(() => event.cancel(CancellationReason.BUDGET)).toThrow(
      EventNotCancellableException,
    );
    expectUnchanged(event, status);
  });

  it.each([null, '', 'weather', 'BUDGET'])(
    'CA-UC09-03: reason %s is rejected without changes',
    (reason) => {
      const event = make(EventStatus.IN_ORGANIZATION);

      expect(() => event.cancel(reason)).toThrow(
        EventInvalidCancellationReasonException,
      );
      expectUnchanged(event, EventStatus.IN_ORGANIZATION);
    },
  );

  it('CA-UC09-07: a cancelled event is final', () => {
    const event = make(EventStatus.IN_ORGANIZATION);
    event.cancel(CancellationReason.SUPPLIER);

    expect(() => event.rename('Outro nome')).toThrow();
    expect(() => event.publish()).toThrow();
    expect(() =>
      event.startSales({ ticketPrice: 1, salesDeadline: new Date('2099-01-01') }),
    ).toThrow();
    expect(() => event.reschedule(RescheduleReason.WEATHER)).toThrow();
    expect(() =>
      event.definePlanning({
        date: new Date('2099-07-01'),
        location: 'x',
        budget: 1,
        responsibles: ['a'],
        activities: ['b'],
      }),
    ).toThrow();
    expect(() => event.cancel(CancellationReason.BUDGET)).toThrow();
    expect(event.getStatus()).toBe(EventStatus.CANCELLED);
  });
});
