import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { EventInvalidBudgetException } from '../../../common/exceptions/event-invalid-budget.exception.js';
import { EventPlanningMissingFieldsException } from '../../../common/exceptions/event-planning-missing-fields.exception.js';
import { EventPlanningNotAllowedException } from '../../../common/exceptions/event-planning-not-allowed.exception.js';
import { EventRescheduleRequiresNewDateException } from '../../../common/exceptions/event-reschedule-requires-new-date.exception.js';
import { Event, type EventPlanningData } from './event.entity.js';

describe('Event.definePlanning (UC02)', () => {
  const stamp = new Date('2026-01-01T00:00:00.000Z');
  const oldDate = new Date('2026-10-01T18:00:00.000Z');
  const make = (status: EventStatus, date: Date | null = null) =>
    new Event(
      '00000000-0000-4000-8000-000000000002',
      'Arena XVIII',
      status,
      date,
      null,
      null,
      [],
      [],
      stamp,
      stamp,
      null,
    );
  const valid = (overrides: Partial<EventPlanningData> = {}): EventPlanningData => ({
    date: new Date('2026-11-24T18:00:00.000Z'),
    location: '  Ginásio UTFPR  ',
    budget: 5000.5,
    responsibles: [' Diretoria ', ' '],
    activities: ['Futsal', ''],
    ...overrides,
  });

  const expectUnchanged = (event: Event, status: EventStatus) => {
    expect(event.getStatus()).toBe(status);
    expect(event.location).toBeNull();
    expect(event.budget).toBeNull();
    expect(event.responsibles).toEqual([]);
    expect(event.activities).toEqual([]);
    expect(event.getUpdatedAt()).toBe(stamp);
  };

  it('CA-UC02-01: planning event becomes planned with normalized data', () => {
    const event = make(EventStatus.PLANNING);

    event.definePlanning(valid());

    expect(event.getStatus()).toBe(EventStatus.PLANNED);
    expect(event.date?.toISOString()).toBe('2026-11-24T18:00:00.000Z');
    expect(event.location).toBe('Ginásio UTFPR');
    expect(event.budget).toBe(5000.5);
    expect(event.responsibles).toEqual(['Diretoria']);
    expect(event.activities).toEqual(['Futsal']);
    expect(event.getUpdatedAt().getTime()).toBeGreaterThan(stamp.getTime());
  });

  it('CA-UC02-01: a zero budget is a valid monetary amount', () => {
    const event = make(EventStatus.PLANNING);

    event.definePlanning(valid({ budget: 0 }));

    expect(event.budget).toBe(0);
  });

  it('CA-UC02-02: rescheduled event with a new date becomes planned', () => {
    const event = make(EventStatus.RESCHEDULED, oldDate);

    event.definePlanning(valid());

    expect(event.getStatus()).toBe(EventStatus.PLANNED);
  });

  it.each([
    EventStatus.PLANNED,
    EventStatus.PUBLISHED,
    EventStatus.IN_ORGANIZATION,
    EventStatus.CANCELLED,
    EventStatus.HELD,
    EventStatus.CLOSED,
  ])('CA-UC02-03: %s events are rejected without changes', (status) => {
    const event = make(status);

    expect(() => event.definePlanning(valid())).toThrow(
      EventPlanningNotAllowedException,
    );
    expectUnchanged(event, status);
  });

  it('CA-UC02-04: missing or blank fields are listed and nothing changes', () => {
    const event = make(EventStatus.PLANNING);

    try {
      event.definePlanning({
        date: null,
        location: '   ',
        budget: null,
        responsibles: [' '],
        activities: [],
      });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(EventPlanningMissingFieldsException);
      expect((error as EventPlanningMissingFieldsException).missingFields).toEqual([
        'date',
        'location',
        'budget',
        'responsibles',
        'activities',
      ]);
    }
    expectUnchanged(event, EventStatus.PLANNING);
  });

  it.each([-1, 10.555, Number.POSITIVE_INFINITY, Number.NaN])(
    'CA-UC02-05: budget %s is rejected without changes',
    (budget) => {
      const event = make(EventStatus.PLANNING);

      expect(() => event.definePlanning(valid({ budget }))).toThrow(
        EventInvalidBudgetException,
      );
      expectUnchanged(event, EventStatus.PLANNING);
    },
  );

  it('CA-UC02-06: rescheduled event with the same date is rejected without changes', () => {
    const event = make(EventStatus.RESCHEDULED, oldDate);

    expect(() =>
      event.definePlanning(valid({ date: new Date(oldDate.getTime()) })),
    ).toThrow(EventRescheduleRequiresNewDateException);
    expect(event.getStatus()).toBe(EventStatus.RESCHEDULED);
    expect(event.location).toBeNull();
    expect(event.getUpdatedAt()).toBe(stamp);
  });
});
