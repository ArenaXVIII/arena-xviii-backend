import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { EventNotFoundException } from '../../../common/exceptions/event-not-found.exception.js';
import { EventPlanningNotAllowedException } from '../../../common/exceptions/event-planning-not-allowed.exception.js';
import { Event } from '../entities/event.entity.js';
import { EventsService } from './events.service.js';

describe('EventsService definePlanning (UC02)', () => {
  const eventId = '00000000-0000-4000-8000-000000000002';
  const planning = {
    date: new Date('2026-11-24T18:00:00.000Z'),
    location: 'Ginásio UTFPR',
    budget: 5000,
    responsibles: ['Diretoria'],
    activities: ['Futsal'],
  };
  const makeEvent = (
    status: EventStatus = EventStatus.PLANNING,
    deletedAt: Date | null = null,
  ) =>
    new Event(eventId, 'Arena XVIII', status, null, null, null, [], [], new Date(), new Date(), deletedAt);
  const makeRepository = () => ({
    findEventById: vi.fn(),
    save: vi.fn().mockImplementation((event: Event) => Promise.resolve(event)),
    listPublishedEvents: vi.fn(),
    findPublishedEventById: vi.fn(),
  });

  it('CA-UC02-01: loads, plans and saves the event', async () => {
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(makeEvent());
    const service = new EventsService(repository);

    const result = await service.definePlanning(eventId, planning);

    expect(result.eventId).toBe(eventId);
    expect(result.status).toBe(EventStatus.PLANNED);
    expect(result.message).toBe('Planejamento do evento definido com sucesso.');
    expect(repository.save).toHaveBeenCalledTimes(1);
    expect(repository.save.mock.calls[0][0].getStatus()).toBe(EventStatus.PLANNED);
  });

  it.each([
    ['unknown', null],
    ['deleted', makeEvent(EventStatus.PLANNING, new Date())],
  ])('CA-UC02-07: %s event throws EventNotFoundException without saving', async (_case, found) => {
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(found);
    const service = new EventsService(repository);

    await expect(service.definePlanning(eventId, planning)).rejects.toBeInstanceOf(
      EventNotFoundException,
    );
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('CA-UC02-03: domain rejection is propagated without saving', async () => {
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(makeEvent(EventStatus.PUBLISHED));
    const service = new EventsService(repository);

    await expect(service.definePlanning(eventId, planning)).rejects.toBeInstanceOf(
      EventPlanningNotAllowedException,
    );
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('CA-UC02-09: propagates persistence failures', async () => {
    const failure = new Error('database detail');
    const repository = makeRepository();
    repository.findEventById.mockResolvedValue(makeEvent());
    repository.save.mockRejectedValue(failure);
    const service = new EventsService(repository);

    await expect(service.definePlanning(eventId, planning)).rejects.toBe(failure);
  });
});
