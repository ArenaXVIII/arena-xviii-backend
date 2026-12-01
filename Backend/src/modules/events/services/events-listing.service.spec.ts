import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { Event } from '../entities/event.entity.js';
import { EventsService } from './events.service.js';

describe('EventsService listing', () => {
  const event = new Event(
    '00000000-0000-4000-8000-000000000001',
    'Arena XVIII',
    EventStatus.PUBLISHED,
    new Date('2026-11-20T18:00:00.000Z'),
    'UTFPR Medianeira',
  );

  it('applies defaults, trims the name filter, and delegates a read-only query', async () => {
    const page = { items: [event], page: 1, limit: 20, total: 1 };
    const repository = {
      findEventById: vi.fn(),
      save: vi.fn(),
      listPublishedEvents: vi.fn().mockResolvedValue(page),
    };
    const service = new EventsService(repository);

    await expect(
      service.listEvents({ name: '  Arena XVIII  ' }),
    ).resolves.toEqual(page);

    expect(repository.listPublishedEvents).toHaveBeenCalledWith({
      page: 1,
      limit: 20,
      name: 'Arena XVIII',
    });
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('omits a blank name filter and propagates repository failures', async () => {
    const failure = new Error('database detail');
    const repository = {
      findEventById: vi.fn(),
      save: vi.fn(),
      listPublishedEvents: vi.fn().mockRejectedValue(failure),
    };
    const service = new EventsService(repository);

    await expect(
      service.listEvents({ page: 3, limit: 10, name: '   ' }),
    ).rejects.toBe(failure);

    expect(repository.listPublishedEvents).toHaveBeenCalledWith({
      page: 3,
      limit: 10,
    });
    expect(repository.save).not.toHaveBeenCalled();
  });
});
