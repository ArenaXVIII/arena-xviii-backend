import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { EventDateNotReachedException } from '../../../common/exceptions/event-date-not-reached.exception.js';
import { EventNotReadyToBeHeldException } from '../../../common/exceptions/event-not-ready-to-be-held.exception.js';
import { Event } from './event.entity.js';

describe('Event.registerEventHeld (UC10)', () => {
  const eventDate = new Date('2026-06-01T18:00:00.000Z');
  const stamp = new Date('2026-01-01T00:00:00.000Z');
  const make = (
    status: EventStatus = EventStatus.IN_ORGANIZATION,
    date: Date | null = eventDate,
  ) =>
    new Event(
      '00000000-0000-4000-8000-000000000010',
      'Arena XVIII',
      status,
      date,
      'Ginásio UTFPR',
      5000,
      ['Diretoria'],
      ['Futsal'],
      stamp,
      stamp,
    );

  it('CA-UC10-01: marks an eligible event held when the event date is reached', () => {
    const event = make();

    event.registerEventHeld(eventDate);

    expect(event.getStatus()).toBe(EventStatus.HELD);
    expect(event.getUpdatedAt().getTime()).toBeGreaterThan(stamp.getTime());
  });

  it('CA-UC10-01: accepts a later current time', () => {
    const event = make();

    event.registerEventHeld(new Date(eventDate.getTime() + 1));

    expect(event.getStatus()).toBe(EventStatus.HELD);
  });

  it.each([
    EventStatus.PLANNING,
    EventStatus.PLANNED,
    EventStatus.PUBLISHED,
    EventStatus.RESCHEDULED,
    EventStatus.CANCELLED,
    EventStatus.HELD,
    EventStatus.CLOSED,
  ])('CA-UC10-03: rejects %s without changing the event', (status) => {
    const event = make(status);

    expect(() => event.registerEventHeld(eventDate)).toThrow(
      EventNotReadyToBeHeldException,
    );
    expect(event.getStatus()).toBe(status);
    expect(event.getUpdatedAt()).toBe(stamp);
  });

  it('CA-UC10-04: rejects a future event date without changing the event', () => {
    const event = make();

    expect(() =>
      event.registerEventHeld(new Date(eventDate.getTime() - 1)),
    ).toThrow(EventDateNotReachedException);
    expect(event.getStatus()).toBe(EventStatus.IN_ORGANIZATION);
    expect(event.getUpdatedAt()).toBe(stamp);
  });

  it('CA-UC10-04: rejects a missing event date without changing the event', () => {
    const event = make(EventStatus.IN_ORGANIZATION, null);

    expect(() => event.registerEventHeld(eventDate)).toThrow(
      EventDateNotReachedException,
    );
    expect(event.getStatus()).toBe(EventStatus.IN_ORGANIZATION);
    expect(event.getUpdatedAt()).toBe(stamp);
  });
});
