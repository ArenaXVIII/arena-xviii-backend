import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { EventNotFoundException } from '../../../common/exceptions/event-not-found.exception.js';
import { Event } from '../entities/event.entity.js';
import { EventsService } from './events.service.js';

describe('EventsService getEventById (UC27)', () => {
  const eventId = '00000000-0000-4000-8000-000000000027';
  const makeRepository = () => ({
    findEventById: vi.fn(),
    save: vi.fn(),
    listPublishedEvents: vi.fn(),
    findPublishedEventById: vi.fn(),
  });

  it('CA-UC27-01: returns the published event from the read-only repository query', async () => {
    const event = new Event(
      eventId,
      'Arena XVIII',
      EventStatus.PUBLISHED,
      new Date('2026-11-24T18:00:00.000Z'),
      'UTFPR Medianeira',
    );
    const repository = makeRepository();
    repository.findPublishedEventById.mockResolvedValue(event);
    const service = new EventsService(repository);

    await expect(service.getEventById(eventId)).resolves.toBe(event);

    expect(repository.findPublishedEventById).toHaveBeenCalledWith(eventId);
    expect(repository.findEventById).not.toHaveBeenCalled();
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('CA-UC27-02/03/04: throws EventNotFoundException when no visible event exists', async () => {
    const repository = makeRepository();
    repository.findPublishedEventById.mockResolvedValue(null);
    const service = new EventsService(repository);

    await expect(service.getEventById(eventId)).rejects.toBeInstanceOf(
      EventNotFoundException,
    );
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('CA-UC27-07: propagates persistence failures', async () => {
    const failure = new Error('database detail');
    const repository = makeRepository();
    repository.findPublishedEventById.mockRejectedValue(failure);
    const service = new EventsService(repository);

    await expect(service.getEventById(eventId)).rejects.toBe(failure);
  });
});
