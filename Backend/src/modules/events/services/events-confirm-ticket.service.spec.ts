import { TicketStatus } from '../../../common/enum/ticket-status.enum.js';
import { TicketAlreadyConfirmedException } from '../../../common/exceptions/ticket-already-confirmed.exception.js';
import { TicketNotFoundException } from '../../../common/exceptions/ticket-not-found.exception.js';
import { Event } from '../entities/event.entity.js';
import { Ticket } from '../entities/ticket.entity.js';
import { EventsService } from './events.service.js';
import { EventStatus } from '../../../common/enum/event-status.enum.js';

describe('Confirm ticket service (UC06)', () => {
  const eventId = '00000000-0000-4000-8000-000000000005';
  const ticketId = '00000000-0000-4000-8000-000000000061';

  const makeEvent = () =>
    new Event(eventId, 'Arena XVIII', EventStatus.IN_ORGANIZATION, null, null, null, [], [], new Date(), new Date(), null, 25, new Date('2026-12-31T00:00:00.000Z'));

  const makeTicket = () =>
    new Ticket(ticketId, eventId, 'Ana', 'ana@example.com', TicketStatus.PENDING, null, new Date(), new Date());

  it('CA-UC06-01: confirms, saves and returns a ticket', async () => {
    const eventRepository = { findEventById: vi.fn().mockResolvedValue(makeEvent()), save: vi.fn() };
    const ticketRepository = { findById: vi.fn().mockResolvedValue(makeTicket()), save: vi.fn(async (ticket: Ticket) => ticket), listByEventId: vi.fn() };
    const service = new EventsService(eventRepository as never, ticketRepository as never);

    const response = await service.confirmTicket(eventId, ticketId);
    expect(response.status).toBe(TicketStatus.CONFIRMED);
    expect(response.paymentAmount).toBe(25);
    expect(ticketRepository.save).toHaveBeenCalledOnce();
  });

  it('CA-UC06-03: rejects a missing ticket', async () => {
    const eventRepository = { findEventById: vi.fn().mockResolvedValue(makeEvent()) };
    const ticketRepository = { findById: vi.fn().mockResolvedValue(null), save: vi.fn(), listByEventId: vi.fn() };
    const service = new EventsService(eventRepository as never, ticketRepository as never);
    await expect(service.confirmTicket(eventId, ticketId)).rejects.toBeInstanceOf(TicketNotFoundException);
  });

  it('CA-UC06-04: rejects an already confirmed ticket', async () => {
    const ticket = makeTicket();
    ticket.confirm(25);
    const eventRepository = { findEventById: vi.fn().mockResolvedValue(makeEvent()) };
    const ticketRepository = { findById: vi.fn().mockResolvedValue(ticket), save: vi.fn(), listByEventId: vi.fn() };
    const service = new EventsService(eventRepository as never, ticketRepository as never);
    await expect(service.confirmTicket(eventId, ticketId)).rejects.toBeInstanceOf(TicketAlreadyConfirmedException);
  });
});
