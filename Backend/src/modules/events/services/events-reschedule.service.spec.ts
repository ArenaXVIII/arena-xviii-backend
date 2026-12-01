import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { RescheduleReason } from '../../../common/enum/reschedule-reason.enum.js';
import { EventNotFoundException } from '../../../common/exceptions/event-not-found.exception.js';
import { EventNotInOrganizationException } from '../../../common/exceptions/event-not-in-organization.exception.js';
import { Event } from '../entities/event.entity.js';
import { EventsService } from './events.service.js';

describe('EventsService rescheduleEvent (UC08)', () => {
  const eventId = '00000000-0000-4000-8000-000000000008';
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

  it('CA-UC08-01: loads, reschedules and saves', async () => {
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(makeEvent());
    const service = new EventsService(repository);

    const result = await service.rescheduleEvent(eventId, 'weather');

    expect(result.status).toBe(EventStatus.RESCHEDULED);
    expect(result.rescheduleReason).toBe(RescheduleReason.WEATHER);
    expect(result.message).toBe('Evento remarcado com sucesso.');
    expect(repository.save).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['unknown', null],
    ['deleted', makeEvent(EventStatus.IN_ORGANIZATION, new Date())],
  ])('CA-UC08-04: %s event throws EventNotFoundException without saving', async (_case, found) => {
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(found);
    const service = new EventsService(repository);

    await expect(service.rescheduleEvent(eventId, 'weather')).rejects.toBeInstanceOf(
      EventNotFoundException,
    );
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('CA-UC08-02: domain rejection is propagated without saving', async () => {
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(makeEvent(EventStatus.PUBLISHED));
    const service = new EventsService(repository);

    await expect(service.rescheduleEvent(eventId, 'weather')).rejects.toBeInstanceOf(
      EventNotInOrganizationException,
    );
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('CA-UC08-06: propagates persistence failures', async () => {
    const failure = new Error('database detail');
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(makeEvent());
    repository.save.mockRejectedValue(failure);
    const service = new EventsService(repository);

    await expect(service.rescheduleEvent(eventId, 'venue')).rejects.toBe(failure);
  });
});
