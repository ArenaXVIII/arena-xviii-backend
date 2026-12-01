import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { EventNameRequiredException } from '../../../common/exceptions/event-name-required.exception.js';
import { EventNotFoundException } from '../../../common/exceptions/event-not-found.exception.js';
import { Event } from '../entities/event.entity.js';
import { EventsService } from './events.service.js';

describe('EventsService renameEvent (UC28)', () => {
  const eventId = '00000000-0000-4000-8000-000000000028';
  const makeEvent = (deletedAt: Date | null = null) =>
    new Event(
      eventId,
      'Arena XVIII',
      EventStatus.PLANNING,
      null,
      null,
      null,
      [],
      [],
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

  it('CA-UC28-01: loads, renames and saves the event', async () => {
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(makeEvent());
    const service = new EventsService(repository);

    const result = await service.renameEvent(eventId, '  Arena XIX ');

    expect(result.name).toBe('Arena XIX');
    expect(repository.findEventById).toHaveBeenCalledWith(eventId);
    expect(repository.save).toHaveBeenCalledTimes(1);
    expect(repository.save.mock.calls[0][0].name).toBe('Arena XIX');
  });

  it.each([
    ['unknown', null],
    ['deleted', makeEvent(new Date())],
  ])(
    'CA-UC28-06/09: %s event throws EventNotFoundException without saving',
    async (_case, found) => {
      const repository = makeRepository();
      repository.findEventById.mockResolvedValue(found);
      const service = new EventsService(repository);

      await expect(
        service.renameEvent(eventId, 'Arena XIX'),
      ).rejects.toBeInstanceOf(EventNotFoundException);
      expect(repository.save).not.toHaveBeenCalled();
    },
  );

  it('CA-UC28-07/09: blank name propagates the domain exception without saving', async () => {
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(makeEvent());
    const service = new EventsService(repository);

    await expect(service.renameEvent(eventId, '   ')).rejects.toBeInstanceOf(
      EventNameRequiredException,
    );
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('CA-UC28-10: propagates persistence failures', async () => {
    const failure = new Error('database detail');
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(makeEvent());
    repository.save.mockRejectedValue(failure);
    const service = new EventsService(repository);

    await expect(service.renameEvent(eventId, 'Arena XIX')).rejects.toBe(
      failure,
    );
  });
});
