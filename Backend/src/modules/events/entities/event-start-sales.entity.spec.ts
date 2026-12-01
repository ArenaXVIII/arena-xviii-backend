import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { EventInvalidSalesDeadlineException } from '../../../common/exceptions/event-invalid-sales-deadline.exception.js';
import { EventInvalidTicketPriceException } from '../../../common/exceptions/event-invalid-ticket-price.exception.js';
import { EventNotPublishedException } from '../../../common/exceptions/event-not-published.exception.js';
import { EventSalesMissingFieldsException } from '../../../common/exceptions/event-sales-missing-fields.exception.js';
import { Event } from './event.entity.js';

describe('Event.startSales (UC04)', () => {
  const stamp = new Date('2026-01-01T00:00:00.000Z');
  const now = new Date('2030-01-01T00:00:00.000Z');
  const eventDate = new Date('2030-06-01T18:00:00.000Z');
  const sales = {
    ticketPrice: 25.5,
    salesDeadline: new Date('2030-05-31T23:59:00.000Z'),
  };
  const make = (status: EventStatus) =>
    new Event(
      '00000000-0000-4000-8000-000000000004',
      'Arena XVIII',
      status,
      eventDate,
      'Ginásio UTFPR',
      5000,
      ['Diretoria'],
      ['Futsal'],
      stamp,
      stamp,
      null,
    );
  const expectUnchanged = (event: Event, status = EventStatus.PUBLISHED) => {
    expect(event.getStatus()).toBe(status);
    expect(event.ticketPrice).toBeNull();
    expect(event.salesDeadline).toBeNull();
    expect(event.getUpdatedAt()).toBe(stamp);
  };

  it('CA-UC04-01/11: published event moves to in_organization with price and deadline', () => {
    const event = make(EventStatus.PUBLISHED);

    event.startSales(sales, now);

    expect(event.getStatus()).toBe(EventStatus.IN_ORGANIZATION);
    expect(event.ticketPrice).toBe(25.5);
    expect(event.salesDeadline?.toISOString()).toBe('2030-05-31T23:59:00.000Z');
    expect(event.getUpdatedAt().getTime()).toBeGreaterThan(stamp.getTime());
    expect(event.name).toBe('Arena XVIII');
    expect(event.location).toBe('Ginásio UTFPR');
    expect(event.budget).toBe(5000);
  });

  it('RN-UC04-03 (candidata): price 0 is a free ticket; deadline may equal the event date', () => {
    const event = make(EventStatus.PUBLISHED);

    event.startSales({ ticketPrice: 0, salesDeadline: eventDate }, now);

    expect(event.ticketPrice).toBe(0);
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

    expect(() => event.startSales(sales, now)).toThrow(EventNotPublishedException);
    expectUnchanged(event, status);
  });

  it('CA-UC04-08: missing price and deadline are listed without changes', () => {
    const event = make(EventStatus.PUBLISHED);

    try {
      event.startSales({ ticketPrice: null, salesDeadline: null }, now);
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(EventSalesMissingFieldsException);
      expect((error as EventSalesMissingFieldsException).missingFields).toEqual([
        'ticketPrice',
        'salesDeadline',
      ]);
    }
    expectUnchanged(event);
  });

  it.each([-1, 10.555, Number.NaN, Number.POSITIVE_INFINITY])(
    'CA-UC04-09: price %s is rejected without changes',
    (ticketPrice) => {
      const event = make(EventStatus.PUBLISHED);

      expect(() => event.startSales({ ...sales, ticketPrice }, now)).toThrow(
        EventInvalidTicketPriceException,
      );
      expectUnchanged(event);
    },
  );

  it.each([
    ['in the past', new Date('2029-12-31T23:59:00.000Z')],
    ['equal to now', now],
    ['after the event date', new Date('2030-06-01T18:00:01.000Z')],
  ])('CA-UC04-10: deadline %s is rejected without changes', (_case, salesDeadline) => {
    const event = make(EventStatus.PUBLISHED);

    expect(() => event.startSales({ ...sales, salesDeadline }, now)).toThrow(
      EventInvalidSalesDeadlineException,
    );
    expectUnchanged(event);
  });
});
