import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { EventNotPublishedException } from '../../../common/exceptions/event-not-published.exception.js';
import { Event } from './event.entity.js';

describe('Event.startSales (UC04)', () => {
  const stamp = new Date('2026-01-01T00:00:00.000Z');
  const make = (status: EventStatus) =>
    new Event(
      '00000000-0000-4000-8000-000000000004',
      'Arena XVIII',
      status,
      new Date('2026-11-24T18:00:00.000Z'),
      'Ginásio UTFPR',
      5000,
      ['Diretoria'],
      ['Futsal'],
      stamp,
      stamp,
      null,
    );

  it('CA-UC04-01: published event moves to in_organization keeping its data', () => {
    const event = make(EventStatus.PUBLISHED);

    event.startSales();

    expect(event.getStatus()).toBe(EventStatus.IN_ORGANIZATION);
    expect(event.getUpdatedAt().getTime()).toBeGreaterThan(stamp.getTime());
    expect(event.name).toBe('Arena XVIII');
    expect(event.location).toBe('Ginásio UTFPR');
    expect(event.budget).toBe(5000);
  });

  it.each([
    EventStatus.PLANNING,
    EventStatus.PLANNED,
    EventStatus.IN_ORGANIZATION,
    EventStatus.RESCHEDULED,
    EventStatus.CANCELLED,
    EventStatus.HELD,
    EventStatus.CLOSED,
  ])('CA-UC04-02: %s events are rejected without changes', (status) => {
    const event = make(status);

    expect(() => event.startSales()).toThrow(EventNotPublishedException);
    expect(event.getStatus()).toBe(status);
    expect(event.getUpdatedAt()).toBe(stamp);
  });
});
