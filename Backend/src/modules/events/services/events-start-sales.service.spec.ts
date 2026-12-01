import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { EventNotFoundException } from '../../../common/exceptions/event-not-found.exception.js';
import { EventNotPublishedException } from '../../../common/exceptions/event-not-published.exception.js';
import { Event } from '../entities/event.entity.js';
import { EventsService } from './events.service.js';

describe('EventsService startSales (UC04)', () => {
  const eventId = '00000000-0000-4000-8000-000000000004';
  const sales = {
    ticketPrice: 25,
    salesDeadline: new Date('2099-05-31T23:59:00.000Z'),
  };
  const makeEvent = (
    status: EventStatus = EventStatus.PUBLISHED,
    deletedAt: Date | null = null,
  ) =>
    new Event(
      eventId,
      'Arena XVIII',
      status,
      new Date('2099-06-01T18:00:00.000Z'),
      'Ginásio',
      1,
      ['D'],
      ['F'],
      new Date(),
      new Date(),
      deletedAt,
    );
  const makeRepository = () => ({
    findEventById: vi.fn(),
    save: vi.fn().mockImplementation((event: Event) => Promise.resolve(event)),
    listPublishedEvents: vi.fn(),
    findPublishedEventById: vi.fn(),
  });

  it('CA-UC04-01/11: loads, starts sales and saves price and deadline', async () => {
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(makeEvent());
    const service = new EventsService(repository);

    const result = await service.startSales(eventId, sales);

    expect(result.status).toBe(EventStatus.IN_ORGANIZATION);
    expect(result.ticketPrice).toBe(25);
    expect(result.salesDeadline.toISOString()).toBe('2099-05-31T23:59:00.000Z');
    expect(result.message).toBe('Vendas/inscrições iniciadas com sucesso.');
    expect(repository.save).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['unknown', null],
    ['deleted', makeEvent(EventStatus.PUBLISHED, new Date())],
  ])('CA-UC04-03: %s event throws EventNotFoundException without saving', async (_case, found) => {
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(found);
    const service = new EventsService(repository);

    await expect(service.startSales(eventId, sales)).rejects.toBeInstanceOf(
      EventNotFoundException,
    );
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('CA-UC04-02: domain rejection is propagated without saving', async () => {
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(makeEvent(EventStatus.PLANNED));
    const service = new EventsService(repository);

    await expect(service.startSales(eventId, sales)).rejects.toBeInstanceOf(
      EventNotPublishedException,
    );
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('CA-UC04-05: propagates persistence failures', async () => {
    const failure = new Error('database detail');
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(makeEvent());
    repository.save.mockRejectedValue(failure);
    const service = new EventsService(repository);

    await expect(service.startSales(eventId, sales)).rejects.toBe(failure);
  });
});
