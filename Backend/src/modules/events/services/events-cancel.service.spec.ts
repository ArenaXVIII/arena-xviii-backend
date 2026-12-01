import { CancellationReason } from '../../../common/enum/cancellation-reason.enum.js';
import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { EventNotCancellableException } from '../../../common/exceptions/event-not-cancellable.exception.js';
import { EventNotFoundException } from '../../../common/exceptions/event-not-found.exception.js';
import { Event } from '../entities/event.entity.js';
import { EventsService } from './events.service.js';

describe('EventsService cancelEvent (UC09)', () => {
  const eventId = '00000000-0000-4000-8000-000000000009';
  const makeEvent = (
    status: EventStatus = EventStatus.IN_ORGANIZATION,
    deletedAt: Date | null = null,
  ) =>
    new Event(eventId, 'Arena XVIII', status, new Date(), 'Ginásio', 1, ['D'], ['F'], new Date(), new Date(), deletedAt);
  const makeRepository = () => ({
    findEventById: vi.fn(),
    save: vi.fn().mockImplementation((event: Event) => Promise.resolve(event)),
    listPublishedEvents: vi.fn(),
    findPublishedEventById: vi.fn(),
  });

  it('CA-UC09-01: loads, cancels and saves', async () => {
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(makeEvent());
    const service = new EventsService(repository);

    const result = await service.cancelEvent(eventId, 'insufficient_sales');

    expect(result.status).toBe(EventStatus.CANCELLED);
    expect(result.cancellationReason).toBe(CancellationReason.INSUFFICIENT_SALES);
    expect(result.message).toBe('Evento cancelado com sucesso.');
    expect(repository.save).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['unknown', null],
    ['deleted', makeEvent(EventStatus.IN_ORGANIZATION, new Date())],
  ])('CA-UC09-04: %s event throws EventNotFoundException without saving', async (_case, found) => {
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(found);
    const service = new EventsService(repository);

    await expect(service.cancelEvent(eventId, 'budget')).rejects.toBeInstanceOf(
      EventNotFoundException,
    );
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('CA-UC09-02: domain rejection is propagated without saving', async () => {
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(makeEvent(EventStatus.PLANNED));
    const service = new EventsService(repository);

    await expect(service.cancelEvent(eventId, 'budget')).rejects.toBeInstanceOf(
      EventNotCancellableException,
    );
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('CA-UC09-06: propagates persistence failures', async () => {
    const failure = new Error('database detail');
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(makeEvent());
    repository.save.mockRejectedValue(failure);
    const service = new EventsService(repository);

    await expect(service.cancelEvent(eventId, 'venue')).rejects.toBe(failure);
  });
});
