import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { TicketStatus } from '../../../common/enum/ticket-status.enum.js';
import { EventHasPendingTicketsException } from '../../../common/exceptions/event-has-pending-tickets.exception.js';
import { EventNotFoundException } from '../../../common/exceptions/event-not-found.exception.js';
import { EventFinancialClosingNotAllowedException } from '../../../common/exceptions/event-financial-closing-not-allowed.exception.js';
import { EventFinancialDataIncompleteException } from '../../../common/exceptions/event-financial-data-incomplete.exception.js';
import { Event } from '../entities/event.entity.js';
import { Ticket } from '../entities/ticket.entity.js';
import { EventsService } from './events.service.js';

describe('Financial closing service (UC11)', () => {
  const eventId = '00000000-0000-4000-8000-000000000011';
  const makeEvent = (status = EventStatus.HELD) =>
    new Event(eventId, 'Arena XVIII', status);
  const makeTicket = (
    ticketId: string,
    status: TicketStatus,
    paymentAmount: number | null,
  ) =>
    new Ticket(
      ticketId,
      eventId,
      'Ana',
      'ana@example.com',
      status,
      paymentAmount,
      new Date(),
      new Date(),
    );
  const setup = (
    event: Event | null,
    tickets: Ticket[] = [],
  ) => {
    const eventRepository = {
      findEventById: vi.fn().mockResolvedValue(event),
      save: vi.fn(async (value: Event) => value),
    };
    const ticketRepository = {
      listByEventId: vi.fn().mockResolvedValue(tickets),
      findById: vi.fn(),
      save: vi.fn(),
    };
    return {
      service: new EventsService(
        eventRepository as never,
        ticketRepository as never,
      ),
      eventRepository,
      ticketRepository,
    };
  };

  it('CA-UC11-01/02: sums confirmed payment amounts and saves the event', async () => {
    const { service, eventRepository } = setup(makeEvent(), [
      makeTicket(
        '00000000-0000-4000-8000-000000000111',
        TicketStatus.CONFIRMED,
        20.25,
      ),
      makeTicket(
        '00000000-0000-4000-8000-000000000112',
        TicketStatus.CONFIRMED,
        34.75,
      ),
    ]);
    const result = await service.closeEventFinancially(eventId, 15.5);
    expect(result.ticketRevenue).toBe(55);
    expect(result.expensesTotal).toBe(15.5);
    expect(result.financialResult).toBe(39.5);
    expect(result.status).toBe(EventStatus.CLOSED);
    expect(eventRepository.save).toHaveBeenCalledOnce();
  });

  it('CA-UC11-04: rejects pending tickets without saving the event', async () => {
    const event = makeEvent();
    const { service, eventRepository } = setup(event, [
      makeTicket(
        '00000000-0000-4000-8000-000000000113',
        TicketStatus.PENDING,
        null,
      ),
    ]);
    await expect(
      service.closeEventFinancially(eventId, 3),
    ).rejects.toMatchObject(
      new EventHasPendingTicketsException(1),
    );
    expect(event.getStatus()).toBe(EventStatus.HELD);
    expect(eventRepository.save).not.toHaveBeenCalled();
  });

  it('CA-UC11-06: rejects confirmed tickets without a recorded payment', async () => {
    const event = makeEvent();
    const { service, eventRepository } = setup(event, [
      makeTicket(
        '00000000-0000-4000-8000-000000000114',
        TicketStatus.CONFIRMED,
        null,
      ),
    ]);
    await expect(
      service.closeEventFinancially(eventId, 0),
    ).rejects.toBeInstanceOf(EventFinancialDataIncompleteException);
    expect(event.getStatus()).toBe(EventStatus.HELD);
    expect(eventRepository.save).not.toHaveBeenCalled();
  });

  it('CA-UC11-02: closes with zero revenue when there are no tickets', async () => {
    const { service } = setup(makeEvent());
    const result = await service.closeEventFinancially(eventId, 0);
    expect(result.ticketRevenue).toBe(0);
    expect(result.financialResult).toBe(0);
  });

  it('CA-UC11-05: rejects missing and non-held events', async () => {
    const missing = setup(null);
    await expect(
      missing.service.closeEventFinancially(eventId, 0),
    ).rejects.toBeInstanceOf(EventNotFoundException);

    const inOrganization = setup(makeEvent(EventStatus.IN_ORGANIZATION));
    await expect(
      inOrganization.service.closeEventFinancially(eventId, 0),
    ).rejects.toBeInstanceOf(EventFinancialClosingNotAllowedException);
    expect(
      inOrganization.ticketRepository.listByEventId,
    ).not.toHaveBeenCalled();
  });
});
