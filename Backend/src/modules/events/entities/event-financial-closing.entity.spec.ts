import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { EventFinancialClosingNotAllowedException } from '../../../common/exceptions/event-financial-closing-not-allowed.exception.js';
import { EventFinancialClosingMissingFieldsException } from '../../../common/exceptions/event-financial-closing-missing-fields.exception.js';
import { EventInvalidFinancialAmountException } from '../../../common/exceptions/event-invalid-financial-amount.exception.js';
import { Event } from './event.entity.js';

describe('Event financial closing (UC11)', () => {
  const makeEvent = (status = EventStatus.HELD) =>
    new Event(
      '00000000-0000-4000-8000-000000000011',
      'Arena XVIII',
      status,
    );

  it('CA-UC11-01/02: closes and records the totals and net result', () => {
    const event = makeEvent();
    event.closeFinancially(55.5, 12.25);
    expect(event.getStatus()).toBe(EventStatus.CLOSED);
    expect(event.ticketRevenue).toBe(55.5);
    expect(event.expensesTotal).toBe(12.25);
    expect(event.financialResult).toBe(43.25);
  });

  it('CA-UC11-05: rejects an event that is not held without mutation', () => {
    const event = makeEvent(EventStatus.IN_ORGANIZATION);
    const previousUpdatedAt = event.getUpdatedAt();
    expect(() => event.closeFinancially(10, 2)).toThrow(
      EventFinancialClosingNotAllowedException,
    );
    expect(event.getStatus()).toBe(EventStatus.IN_ORGANIZATION);
    expect(event.ticketRevenue).toBeNull();
    expect(event.getUpdatedAt()).toBe(previousUpdatedAt);
  });

  it('CA-UC11-03: rejects missing expenses without mutation', () => {
    const event = makeEvent();
    expect(() => event.closeFinancially(10, null)).toThrow(
      EventFinancialClosingMissingFieldsException,
    );
    expect(event.getStatus()).toBe(EventStatus.HELD);
    expect(event.financialResult).toBeNull();
  });

  it.each([-0.01, 1.234, Number.NaN])(
    'CA-UC11-03: rejects invalid expense amounts',
    (expensesTotal) => {
      const event = makeEvent();
      expect(() => event.closeFinancially(10, expensesTotal)).toThrow(
        EventInvalidFinancialAmountException,
      );
      expect(event.getStatus()).toBe(EventStatus.HELD);
    },
  );
});
