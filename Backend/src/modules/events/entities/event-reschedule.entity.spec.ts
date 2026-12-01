import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { RescheduleReason } from '../../../common/enum/reschedule-reason.enum.js';
import { EventInvalidRescheduleReasonException } from '../../../common/exceptions/event-invalid-reschedule-reason.exception.js';
import { EventNotInOrganizationException } from '../../../common/exceptions/event-not-in-organization.exception.js';
import { Event } from './event.entity.js';

describe('Event.reschedule (UC08)', () => {
  const stamp = new Date('2026-01-01T00:00:00.000Z');
  const make = (status: EventStatus) =>
    new Event(
      '00000000-0000-4000-8000-000000000008',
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
    expect(event.rescheduleReason).toBeNull();
    expect(event.getUpdatedAt()).toBe(stamp);
  };

  it.each([RescheduleReason.WEATHER, RescheduleReason.VENUE])(
    'CA-UC08-01: in_organization event is rescheduled for %s keeping its data',
    (reason) => {
      const event = make(EventStatus.IN_ORGANIZATION);

      event.reschedule(reason);

      expect(event.getStatus()).toBe(EventStatus.RESCHEDULED);
      expect(event.rescheduleReason).toBe(reason);
      expect(event.getUpdatedAt().getTime()).toBeGreaterThan(stamp.getTime());
      expect(event.date?.toISOString()).toBe('2099-06-01T18:00:00.000Z');
      expect(event.location).toBe('Ginásio UTFPR');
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
  ])('CA-UC08-02: %s events are rejected without changes', (status) => {
    const event = make(status);

    expect(() => event.reschedule(RescheduleReason.WEATHER)).toThrow(
      EventNotInOrganizationException,
    );
    expectUnchanged(event, status);
  });

  it.each([null, '', 'falta de verba', 'WEATHER'])(
    'CA-UC08-03: reason %s is rejected without changes',
    (reason) => {
      const event = make(EventStatus.IN_ORGANIZATION);

      expect(() => event.reschedule(reason)).toThrow(
        EventInvalidRescheduleReasonException,
      );
      expectUnchanged(event, EventStatus.IN_ORGANIZATION);
    },
  );
});
