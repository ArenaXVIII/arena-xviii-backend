import {
  Inject,
  Injectable,
  Optional,
  UnprocessableEntityException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { EventStatus } from '../../../common/enum/event-status.enum.js';
import {
  type EventListingPage,
  type EventListingQuery,
  EVENTS_REPOSITORY,
  type IEventsRepository,
} from '../repositories/events.repository.interface.js';
import { EventNotFoundException } from '../../../common/exceptions/event-not-found.exception.js';
import {
  Event,
  type EventPlanningData,
  type EventSalesData,
} from '../entities/event.entity.js';
import { CancelEventResponseDto } from '../dtos/cancel-event-response.dto.js';
import { RescheduleEventResponseDto } from '../dtos/reschedule-event-response.dto.js';
import { StartSalesResponseDto } from '../dtos/start-sales-response.dto.js';
import { DefinePlanningResponseDto } from '../dtos/define-planning-response.dto.js';
import { PublishEventResponseDto } from '../dtos/publish-event-response.dto.js';
import { CreateEventResponseDto } from '../dtos/create-event-response.dto.js';
import { RegisterEventHeldResponseDto } from '../dtos/register-event-held-response.dto.js';
import { RegisterTicketResponseDto } from '../dtos/register-ticket-response.dto.js';
import { Ticket } from '../entities/ticket.entity.js';
import {
  TICKETS_REPOSITORY,
  type ITicketsRepository,
} from '../repositories/tickets.repository.interface.js';
import { TicketNotFoundException } from '../../../common/exceptions/ticket-not-found.exception.js';
import { EventTicketRegistrationNotAllowedException } from '../../../common/exceptions/event-ticket-registration-not-allowed.exception.js';
import { ConfirmTicketResponseDto } from '../dtos/confirm-ticket-response.dto.js';
import { Task } from '../entities/task.entity.js';
import { TaskResponseDto } from '../dtos/task-response.dto.js';
import {
  TASKS_REPOSITORY,
  type ITasksRepository,
} from '../repositories/tasks.repository.interface.js';
import { TaskNotFoundException } from '../../../common/exceptions/task-not-found.exception.js';
import { TicketStatus } from '../../../common/enum/ticket-status.enum.js';
import { EventHasPendingTicketsException } from '../../../common/exceptions/event-has-pending-tickets.exception.js';
import { EventFinancialDataIncompleteException } from '../../../common/exceptions/event-financial-data-incomplete.exception.js';
import { FinancialClosingResponseDto } from '../dtos/financial-closing-response.dto.js';

@Injectable()
export class EventsService {
  constructor(
    @Inject(EVENTS_REPOSITORY)
    private readonly eventsRepository: IEventsRepository,
    @Optional()
    @Inject(TICKETS_REPOSITORY)
    private readonly ticketsRepository?: ITicketsRepository,
    @Optional()
    @Inject(TASKS_REPOSITORY)
    private readonly tasksRepository?: ITasksRepository,
  ) {}

  async createEvent(name: string): Promise<CreateEventResponseDto> {
    const normalizedName = name.trim();

    if (!normalizedName) {
      throw new UnprocessableEntityException(
        'Event name is required and cannot be empty.',
      );
    }

    const event = new Event(
      randomUUID(),
      normalizedName,
      EventStatus.PLANNING,
      null,
      null,
      null,
      [],
      [],
      new Date(),
      new Date(),
      null,
    );

    const savedEvent = await this.eventsRepository.save(event);

    return new CreateEventResponseDto(
      savedEvent.eventId,
      savedEvent.getStatus(),
      savedEvent.getUpdatedAt(),
      'Evento cadastrado com sucesso.',
    );
  }

  async publishEvent(eventId: string): Promise<PublishEventResponseDto> {
    const event = await this.eventsRepository.findEventById(eventId);
    if (!event) {
      throw new EventNotFoundException();
    }

    event.publish();

    const savedEvent = await this.eventsRepository.save(event);

    return new PublishEventResponseDto(
      savedEvent.eventId,
      savedEvent.getStatus(),
      savedEvent.getUpdatedAt(),
      'Evento divulgado com sucesso.',
    );
  }

  async cancelEvent(
    eventId: string,
    reason: string | null,
  ): Promise<CancelEventResponseDto> {
    const event = await this.eventsRepository.findEventById(eventId);
    if (!event || event.deletedAt !== null) {
      throw new EventNotFoundException();
    }

    event.cancel(reason);

    const savedEvent = await this.eventsRepository.save(event);

    return new CancelEventResponseDto(
      savedEvent.eventId,
      savedEvent.getStatus(),
      savedEvent.cancellationReason!,
      savedEvent.getUpdatedAt(),
      'Evento cancelado com sucesso.',
    );
  }

  async registerEventHeld(
    eventId: string,
  ): Promise<RegisterEventHeldResponseDto> {
    const event = await this.eventsRepository.findEventById(eventId);
    if (!event || event.deletedAt !== null) {
      throw new EventNotFoundException();
    }

    event.registerEventHeld();

    const savedEvent = await this.eventsRepository.save(event);

    return new RegisterEventHeldResponseDto(
      savedEvent.eventId,
      savedEvent.getStatus(),
      savedEvent.getUpdatedAt(),
      'Realização do evento registrada com sucesso.',
    );
  }

  async registerTicket(
    eventId: string,
    participant: { name: string | null; email: string | null },
    now: Date = new Date(),
  ): Promise<RegisterTicketResponseDto> {
    const event = await this.eventsRepository.findEventById(eventId);
    if (!event || event.deletedAt !== null) {
      throw new EventNotFoundException();
    }

    event.assertTicketRegistrationAllowed(now);
    const ticket = Ticket.create(eventId, participant.name, participant.email);
    const savedTicket = await this.getTicketsRepository().save(ticket);

    return new RegisterTicketResponseDto(
      savedTicket.ticketId,
      savedTicket.eventId,
      savedTicket.name,
      savedTicket.email,
      savedTicket.getStatus(),
      savedTicket.createdAt,
      'Ingresso registrado com sucesso.',
    );
  }

  async confirmTicket(
    eventId: string,
    ticketId: string,
  ): Promise<ConfirmTicketResponseDto> {
    const event = await this.eventsRepository.findEventById(eventId);
    if (!event || event.deletedAt !== null) {
      throw new EventNotFoundException();
    }

    const ticket = await this.getTicketsRepository().findById(ticketId);
    if (!ticket || ticket.eventId !== eventId) {
      throw new TicketNotFoundException();
    }
    if (event.ticketPrice === null) {
      throw new EventTicketRegistrationNotAllowedException();
    }

    ticket.confirm(event.ticketPrice);
    const savedTicket = await this.getTicketsRepository().save(ticket);

    return new ConfirmTicketResponseDto(
      savedTicket.ticketId,
      savedTicket.eventId,
      savedTicket.name,
      savedTicket.email,
      savedTicket.getStatus(),
      savedTicket.paymentAmount,
      savedTicket.getUpdatedAt(),
      'Ingresso confirmado com sucesso.',
    );
  }

  async createTask(
    eventId: string,
    input: { description: string | null; responsible: string | null },
  ): Promise<TaskResponseDto> {
    const event = await this.findTaskEvent(eventId);
    event.assertTasksAllowed();

    const task = Task.create(eventId, input.description, input.responsible);
    return this.toTaskResponse(await this.getTasksRepository().save(task));
  }

  async listTasks(eventId: string): Promise<TaskResponseDto[]> {
    const event = await this.findTaskEvent(eventId);
    event.assertTasksAllowed();

    const tasks = await this.getTasksRepository().listByEventId(eventId);
    return tasks.map((task) => this.toTaskResponse(task));
  }

  async completeTask(
    eventId: string,
    taskId: string,
  ): Promise<TaskResponseDto> {
    const event = await this.findTaskEvent(eventId);
    event.assertTasksAllowed();

    const repository = this.getTasksRepository();
    const task = await repository.findById(taskId);
    if (!task || task.eventId !== eventId) {
      throw new TaskNotFoundException();
    }

    task.complete();
    return this.toTaskResponse(await repository.save(task));
  }

  async closeEventFinancially(
    eventId: string,
    expensesTotal: number | null,
  ): Promise<FinancialClosingResponseDto> {
    const event = await this.eventsRepository.findEventById(eventId);
    if (!event || event.deletedAt !== null) {
      throw new EventNotFoundException();
    }
    event.assertFinancialClosingAllowed();

    const tickets = await this.getTicketsRepository().listByEventId(eventId);
    const pendingCount = tickets.filter(
      (ticket) => ticket.getStatus() === TicketStatus.PENDING,
    ).length;
    if (pendingCount > 0) {
      throw new EventHasPendingTicketsException(pendingCount);
    }

    let revenueInCents = 0;
    for (const ticket of tickets) {
      if (ticket.getStatus() !== TicketStatus.CONFIRMED) {
        continue;
      }

      const amount = ticket.paymentAmount;
      if (
        amount === null ||
        !Number.isFinite(amount) ||
        amount < 0 ||
        Math.abs(Math.round(amount * 100) - amount * 100) >= 1e-6
      ) {
        throw new EventFinancialDataIncompleteException();
      }

      revenueInCents += Math.round(amount * 100);
      if (!Number.isSafeInteger(revenueInCents)) {
        throw new EventFinancialDataIncompleteException();
      }
    }

    event.closeFinancially(revenueInCents / 100, expensesTotal);
    const savedEvent = await this.eventsRepository.save(event);
    if (
      savedEvent.ticketRevenue === null ||
      savedEvent.expensesTotal === null ||
      savedEvent.financialResult === null
    ) {
      throw new Error('Persisted financial closing data is incomplete.');
    }

    return new FinancialClosingResponseDto(
      savedEvent.eventId,
      savedEvent.getStatus(),
      savedEvent.ticketRevenue,
      savedEvent.expensesTotal,
      savedEvent.financialResult,
      savedEvent.getUpdatedAt(),
      'Fechamento financeiro realizado com sucesso.',
    );
  }

  async rescheduleEvent(
    eventId: string,
    reason: string | null,
  ): Promise<RescheduleEventResponseDto> {
    const event = await this.eventsRepository.findEventById(eventId);
    if (!event || event.deletedAt !== null) {
      throw new EventNotFoundException();
    }

    event.reschedule(reason);

    const savedEvent = await this.eventsRepository.save(event);

    return new RescheduleEventResponseDto(
      savedEvent.eventId,
      savedEvent.getStatus(),
      savedEvent.rescheduleReason!,
      savedEvent.getUpdatedAt(),
      'Evento remarcado com sucesso.',
    );
  }

  async startSales(
    eventId: string,
    data: EventSalesData,
  ): Promise<StartSalesResponseDto> {
    const event = await this.eventsRepository.findEventById(eventId);
    if (!event || event.deletedAt !== null) {
      throw new EventNotFoundException();
    }

    event.startSales(data);

    const savedEvent = await this.eventsRepository.save(event);

    return new StartSalesResponseDto(
      savedEvent.eventId,
      savedEvent.getStatus(),
      savedEvent.ticketPrice!,
      savedEvent.salesDeadline!,
      savedEvent.getUpdatedAt(),
      'Vendas/inscrições iniciadas com sucesso.',
    );
  }

  async definePlanning(
    eventId: string,
    data: EventPlanningData,
  ): Promise<DefinePlanningResponseDto> {
    const event = await this.eventsRepository.findEventById(eventId);
    if (!event || event.deletedAt !== null) {
      throw new EventNotFoundException();
    }

    event.definePlanning(data);

    const savedEvent = await this.eventsRepository.save(event);

    return new DefinePlanningResponseDto(
      savedEvent.eventId,
      savedEvent.getStatus(),
      savedEvent.getUpdatedAt(),
      'Planejamento do evento definido com sucesso.',
    );
  }

  async renameEvent(eventId: string, name: string): Promise<Event> {
    const event = await this.eventsRepository.findEventById(eventId);
    if (!event || event.deletedAt !== null) {
      throw new EventNotFoundException();
    }

    event.rename(name);

    return this.eventsRepository.save(event);
  }

  async getEventById(eventId: string): Promise<Event> {
    const event = await this.eventsRepository.findPublishedEventById(eventId);
    if (!event) {
      throw new EventNotFoundException();
    }

    return event;
  }

  async listEvents(
    query: Partial<EventListingQuery> = {},
  ): Promise<EventListingPage> {
    const name = query.name?.trim();

    return this.eventsRepository.listPublishedEvents({
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      ...(name ? { name } : {}),
    });
  }

  private getTicketsRepository(): ITicketsRepository {
    if (!this.ticketsRepository) {
      throw new Error('Ticket repository is not configured.');
    }
    return this.ticketsRepository;
  }

  private async findTaskEvent(eventId: string): Promise<Event> {
    const event = await this.eventsRepository.findEventById(eventId);
    if (!event || event.deletedAt !== null) {
      throw new EventNotFoundException();
    }
    return event;
  }

  private getTasksRepository(): ITasksRepository {
    if (!this.tasksRepository) {
      throw new Error('Task repository is not configured.');
    }
    return this.tasksRepository;
  }

  private toTaskResponse(task: Task): TaskResponseDto {
    return new TaskResponseDto(
      task.taskId,
      task.eventId,
      task.description,
      task.responsible,
      task.getStatus(),
      task.createdAt,
      task.getUpdatedAt(),
    );
  }
}