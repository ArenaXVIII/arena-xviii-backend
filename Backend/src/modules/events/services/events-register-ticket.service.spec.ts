import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { TicketStatus } from '../../../common/enum/ticket-status.enum.js';
import { EventNotFoundException } from '../../../common/exceptions/event-not-found.exception.js';
import { EventTicketRegistrationNotAllowedException } from '../../../common/exceptions/event-ticket-registration-not-allowed.exception.js';
import { EventTicketSalesClosedException } from '../../../common/exceptions/event-ticket-sales-closed.exception.js';
import { Event } from '../entities/event.entity.js';
import { Ticket } from '../entities/ticket.entity.js';
import { EventsService } from './events.service.js';

describe('EventsService.registerTicket (UC05)', () => {
  const eventId = '00000000-0000-4000-8000-000000000005';
  const deadline = new Date(Date.now() + 60_000);
  const makeEvent = (
    status: EventStatus = EventStatus.IN_ORGANIZATION,
    deletedAt: Date | null = null,
    salesDeadline: Date | null = deadline,
  ) =>
    new Event(
      eventId,
      'Arena XVIII',
      status,
      new Date('2099-06-01T18:00:00.000Z'),
      'Ginásio',
      5000,
      ['D'],
      ['F'],
      new Date(),
      new Date(),
      deletedAt,
      25,
      salesDeadline,
    );
  const makeEventsRepository = () => ({
    findEventById: vi.fn(),
    save: vi.fn(),
    listPublishedEvents: vi.fn(),
    findPublishedEventById: vi.fn(),
  });
  const makeTicketsRepository = () => ({
    save: vi.fn().mockImplementation((ticket: Ticket) => Promise.resolve(ticket)),
    findById: vi.fn(),
    listByEventId: vi.fn(),
  });

  it('CA-UC05-01: persists a pending ticket linked to the event', async () => {
    const eventsRepository = makeEventsRepository();
    const ticketsRepository = makeTicketsRepository();
    eventsRepository.findEventById.mockResolvedValue(makeEvent());
    const service = new EventsService(eventsRepository, ticketsRepository);

    const result = await service.registerTicket(eventId, {
      name: 'Ana Pessoa',
      email: 'ana@example.com',
    });

    expect(result).toMatchObject({
      eventId,
      name: 'Ana Pessoa',
      email: 'ana@example.com',
      status: TicketStatus.PENDING,
    });
    expect(ticketsRepository.save).toHaveBeenCalledOnce();
  });

  it.each([
    ['unknown', null],
    ['deleted', makeEvent(EventStatus.IN_ORGANIZATION, new Date())],
  ])('CA-UC05-02: rejects %s event without creating a ticket', async (_case, event) => {
    const eventsRepository = makeEventsRepository();
    const ticketsRepository = makeTicketsRepository();
    eventsRepository.findEventById.mockResolvedValue(event);
    const service = new EventsService(eventsRepository, ticketsRepository);

    await expect(
      service.registerTicket(eventId, { name: 'Ana', email: 'ana@example.com' }),
    ).rejects.toBeInstanceOf(EventNotFoundException);
    expect(ticketsRepository.save).not.toHaveBeenCalled();
  });

  it.each([
    [
      EventStatus.PLANNED,
      deadline,
      EventTicketRegistrationNotAllowedException,
    ],
    [
      EventStatus.IN_ORGANIZATION,
      new Date(Date.now() - 60_000),
      EventTicketSalesClosedException,
    ],
  ])('CA-UC05-03/04: rejects ineligible sales without creating a ticket', async (status, salesDeadline, error) => {
    const eventsRepository = makeEventsRepository();
    const ticketsRepository = makeTicketsRepository();
    eventsRepository.findEventById.mockResolvedValue(
      makeEvent(status, null, salesDeadline),
    );
    const service = new EventsService(eventsRepository, ticketsRepository);

    await expect(
      service.registerTicket(eventId, { name: 'Ana', email: 'ana@example.com' }),
    ).rejects.toBeInstanceOf(error);
    expect(ticketsRepository.save).not.toHaveBeenCalled();
  });

  it('CA-UC05-07: propagates persistence errors', async () => {
    const failure = new Error('database detail');
    const eventsRepository = makeEventsRepository();
    const ticketsRepository = makeTicketsRepository();
    eventsRepository.findEventById.mockResolvedValue(makeEvent());
    ticketsRepository.save.mockRejectedValue(failure);
    const service = new EventsService(eventsRepository, ticketsRepository);

    await expect(
      service.registerTicket(eventId, { name: 'Ana', email: 'ana@example.com' }),
    ).rejects.toBe(failure);
  });
});
