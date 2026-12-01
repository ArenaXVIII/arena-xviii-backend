import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { EventNameChangeNotAllowedException } from '../../../common/exceptions/event-name-change-not-allowed.exception.js';
import { EventNameRequiredException } from '../../../common/exceptions/event-name-required.exception.js';
import { Event } from './event.entity.js';

describe('Event.rename (UC28)', () => {
  const updatedAt = new Date('2026-01-01T00:00:00.000Z');
  const make = (status: EventStatus = EventStatus.PLANNED) =>
    new Event(
      '00000000-0000-4000-8000-000000000028',
      'Arena XVIII',
      status,
      new Date('2026-11-24T18:00:00.000Z'),
      'UTFPR Medianeira',
      5000,
      ['responsible'],
      ['activity'],
      updatedAt,
      updatedAt,
      null,
    );

  it('CA-UC28-01/02: trims the new name, advances updatedAt and keeps other attributes', () => {
    const event = make();

    event.rename('  Arena XIX  ');

    expect(event.name).toBe('Arena XIX');
    expect(event.getUpdatedAt().getTime()).toBeGreaterThan(updatedAt.getTime());
    expect(event.getStatus()).toBe(EventStatus.PLANNED);
    expect(event.date?.toISOString()).toBe('2026-11-24T18:00:00.000Z');
    expect(event.location).toBe('UTFPR Medianeira');
    expect(event.budget).toBe(5000);
    expect(event.responsibles).toEqual(['responsible']);
    expect(event.activities).toEqual(['activity']);
    expect(event.createdAt).toBe(updatedAt);
  });

  it('CA-UC28-03: same name after trim keeps updatedAt', () => {
    const event = make();

    event.rename(' Arena XVIII ');

    expect(event.name).toBe('Arena XVIII');
    expect(event.getUpdatedAt()).toBe(updatedAt);
  });

  it('CA-UC28-07/09: blank name throws a domain exception and changes nothing', () => {
    const event = make();

    expect(() => event.rename('   ')).toThrow(EventNameRequiredException);
    expect(event.name).toBe('Arena XVIII');
    expect(event.getUpdatedAt()).toBe(updatedAt);
  });

  it.each([EventStatus.CANCELLED, EventStatus.CLOSED])(
    'CA-UC28-08/09: %s events cannot be renamed and stay unchanged',
    (status) => {
      const event = make(status);

      expect(() => event.rename('Arena XIX')).toThrow(
        EventNameChangeNotAllowedException,
      );
      expect(event.name).toBe('Arena XVIII');
      expect(event.getUpdatedAt()).toBe(updatedAt);
    },
  );

  it.each([
    EventStatus.PLANNING,
    EventStatus.PLANNED,
    EventStatus.PUBLISHED,
    EventStatus.IN_ORGANIZATION,
    EventStatus.RESCHEDULED,
    EventStatus.HELD,
  ])('allows renaming in %s', (status) => {
    const event = make(status);

    event.rename('Arena XIX');

    expect(event.name).toBe('Arena XIX');
  });
});
