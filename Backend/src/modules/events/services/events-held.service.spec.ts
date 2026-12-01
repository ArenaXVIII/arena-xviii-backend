import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { EventDateNotReachedException } from '../../../common/exceptions/event-date-not-reached.exception.js';
import { EventNotFoundException } from '../../../common/exceptions/event-not-found.exception.js';
import { EventNotReadyToBeHeldException } from '../../../common/exceptions/event-not-ready-to-be-held.exception.js';
import { Event } from '../entities/event.entity.js';
import { EventsService } from './events.service.js';

describe('EventsService.registerEventHeld (UC10)', () => {
  const eventId = '00000000-0000-4000-8000-000000000010';
  const eventDate = new Date('2026-06-01T18:00:00.000Z');
  const makeEvent = (
    status: EventStatus = EventStatus.IN_ORGANIZATION,
    deletedAt: Date | null = null,
    date: Date | null = eventDate,
  ) =>
    new Event(
      eventId,
      'Arena XVIII',
      status,
      date,
      'Ginásio',
      1,
      ['D'],
      ['F'],
      new Date('2026-01-01T00:00:00.000Z'),
      new Date('2026-01-01T00:00:00.000Z'),
      deletedAt,
    );
  const makeRepository = () => ({
    findEventById: vi.fn(),
    save: vi.fn().mockImplementation((event: Event) => Promise.resolve(event)),
    listPublishedEvents: vi.fn(),
    findPublishedEventById: vi.fn(),
  });

  it('CA-UC10-01: loads, registers and saves', async () => {
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(makeEvent());
    const service = new EventsService(repository);

    const result = await service.registerEventHeld(eventId);

    expect(result).toEqual({
      eventId,
      status: EventStatus.HELD,
      updatedAt: expect.any(Date),
      message: 'Realização do evento registrada com sucesso.',
    });
    expect(repository.save).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['unknown', null],
    ['deleted', makeEvent(EventStatus.IN_ORGANIZATION, new Date())],
  ])('CA-UC10-02: %s event throws EventNotFoundException without saving', async (_case, found) => {
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(found);
    const service = new EventsService(repository);

    await expect(service.registerEventHeld(eventId)).rejects.toBeInstanceOf(
      EventNotFoundException,
    );
    expect(repository.save).not.toHaveBeenCalled();
  });

  it.each([
    {
      status: EventStatus.PLANNED,
      date: eventDate,
      error: EventNotReadyToBeHeldException,
    },
    {
      status: EventStatus.IN_ORGANIZATION,
      date: new Date(Date.now() + 60_000),
      error: EventDateNotReachedException,
    },
  ])('CA-UC10-03/04: propagates domain rejection without saving', async ({ status, date, error }) => {
    const repository = makeRepository();
    const event = makeEvent(status, null, date);
    repository.findEventById.mockResolvedValue(event);
    const service = new EventsService(repository);

    await expect(service.registerEventHeld(eventId)).rejects.toBeInstanceOf(
      error,
    );
    expect(repository.save).not.toHaveBeenCalled();
    expect(event.getStatus()).toBe(status);
  });

  it('CA-UC10-06: propagates persistence failures', async () => {
    const failure = new Error('database detail');
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(makeEvent());
    repository.save.mockRejectedValue(failure);
    const service = new EventsService(repository);

    await expect(service.registerEventHeld(eventId)).rejects.toBe(failure);
  });
});
