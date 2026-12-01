import {
  Controller,
  Body,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseFilters,
} from '@nestjs/common';
import { EventsService } from './services/events.service.js';
import { PublishEventParamsDto } from './dtos/publish-event-params.dto.js';
import { EventsExceptionFilter } from './events-exception.filter.js';
import { toPublishEventResponse } from './mappers/publish-event-response.mapper.js';
import { ListEventsQueryDto } from './dtos/list-events-query.dto.js';
import { ListEventsResponseDto } from './dtos/list-events-response.dto.js';
import { toListEventsResponse } from './mappers/list-events-response.mapper.js';
import { GetEventResponseDto } from './dtos/get-event-response.dto.js';
import { toGetEventResponse } from './mappers/get-event-response.mapper.js';
import { EventIdParamsDto } from './dtos/event-id-params.dto.js';
import { CancelEventDto } from './dtos/cancel-event.dto.js';
import { toCancelEventResponse } from './mappers/cancel-event-response.mapper.js';
import { RescheduleEventDto } from './dtos/reschedule-event.dto.js';
import { toRescheduleEventResponse } from './mappers/reschedule-event-response.mapper.js';
import { StartSalesDto } from './dtos/start-sales.dto.js';
import { toStartSalesResponse } from './mappers/start-sales-response.mapper.js';
import { DefinePlanningDto } from './dtos/define-planning.dto.js';
import { toDefinePlanningResponse } from './mappers/define-planning-response.mapper.js';
import { UpdateEventDto } from './dtos/update-event.dto.js';
import { UpdateEventResponseDto } from './dtos/update-event-response.dto.js';
import { toUpdateEventResponse } from './mappers/update-event-response.mapper.js';
import { toRegisterEventHeldResponse } from './mappers/register-event-held-response.mapper.js';
import { RegisterTicketDto } from './dtos/register-ticket.dto.js';
import { toRegisterTicketResponse } from './mappers/register-ticket-response.mapper.js';
import { TicketIdParamsDto } from './dtos/ticket-id-params.dto.js';
import { toConfirmTicketResponse } from './mappers/confirm-ticket-response.mapper.js';
import { CreateTaskDto } from './dtos/create-task.dto.js';
import { TaskIdParamsDto } from './dtos/task-id-params.dto.js';
import { toTaskResponse } from './mappers/task-response.mapper.js';
import { FinancialClosingDto } from './dtos/financial-closing.dto.js';
import { toFinancialClosingResponse } from './mappers/financial-closing-response.mapper.js';

@Controller('events')
@UseFilters(EventsExceptionFilter)
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  async list(
    @Query() query: ListEventsQueryDto,
  ): Promise<ListEventsResponseDto> {
    const page = await this.eventsService.listEvents(query);
    return toListEventsResponse(page);
  }

  @Get(':eventId')
  async getById(
    @Param() params: EventIdParamsDto,
  ): Promise<GetEventResponseDto> {
    const event = await this.eventsService.getEventById(params.eventId);
    return toGetEventResponse(event);
  }

  @Patch(':eventId')
  async update(
    @Param() params: EventIdParamsDto,
    @Body() body: UpdateEventDto,
  ): Promise<UpdateEventResponseDto> {
    const event = await this.eventsService.renameEvent(
      params.eventId,
      body.name,
    );
    return toUpdateEventResponse(event);
  }

  @Put(':eventId/planning')
  async definePlanning(
    @Param() params: EventIdParamsDto,
    @Body() body: DefinePlanningDto,
  ) {
    const response = await this.eventsService.definePlanning(params.eventId, {
      date: body.date ? new Date(body.date) : null,
      location: body.location ?? null,
      budget: body.budget ?? null,
      responsibles: body.responsibles ?? [],
      activities: body.activities ?? [],
    });
    return toDefinePlanningResponse(response);
  }

  @Patch(':eventId/cancel')
  async cancel(
    @Param() params: EventIdParamsDto,
    @Body() body: CancelEventDto,
  ) {
    const response = await this.eventsService.cancelEvent(
      params.eventId,
      body?.reason ?? null,
    );
    return toCancelEventResponse(response);
  }

  @Patch(':eventId/held')
  async registerHeld(@Param() params: EventIdParamsDto) {
    const response = await this.eventsService.registerEventHeld(
      params.eventId,
    );
    return toRegisterEventHeldResponse(response);
  }

  @Post(':eventId/tickets')
  async registerTicket(
    @Param() params: EventIdParamsDto,
    @Body() body: RegisterTicketDto,
  ) {
    const response = await this.eventsService.registerTicket(params.eventId, {
      name: body?.name ?? null,
      email: body?.email ?? null,
    });
    return toRegisterTicketResponse(response);
  }

  @Patch(':eventId/tickets/:ticketId/confirm')
  async confirmTicket(
    @Param() eventParams: EventIdParamsDto,
    @Param() ticketParams: TicketIdParamsDto,
  ) {
    const response = await this.eventsService.confirmTicket(
      eventParams.eventId,
      ticketParams.ticketId,
    );
    return toConfirmTicketResponse(response);
  }

  @Post(':eventId/tasks')
  async createTask(
    @Param() params: EventIdParamsDto,
    @Body() body: CreateTaskDto,
  ) {
    const response = await this.eventsService.createTask(params.eventId, {
      description: body?.description ?? null,
      responsible: body?.responsible ?? null,
    });
    return toTaskResponse(response);
  }

  @Get(':eventId/tasks')
  async listTasks(@Param() params: EventIdParamsDto) {
    const response = await this.eventsService.listTasks(params.eventId);
    return response.map(toTaskResponse);
  }

  @Patch(':eventId/tasks/:taskId/done')
  async completeTask(
    @Param() eventParams: EventIdParamsDto,
    @Param() taskParams: TaskIdParamsDto,
  ) {
    const response = await this.eventsService.completeTask(
      eventParams.eventId,
      taskParams.taskId,
    );
    return toTaskResponse(response);
  }

  @Post(':eventId/financial-closing')
  @HttpCode(HttpStatus.OK)
  async closeFinancially(
    @Param() params: EventIdParamsDto,
    @Body() body: FinancialClosingDto,
  ) {
    const response = await this.eventsService.closeEventFinancially(
      params.eventId,
      body?.expensesTotal ?? null,
    );
    return toFinancialClosingResponse(response);
  }

  @Patch(':eventId/reschedule')
  async reschedule(
    @Param() params: EventIdParamsDto,
    @Body() body: RescheduleEventDto,
  ) {
    const response = await this.eventsService.rescheduleEvent(
      params.eventId,
      body?.reason ?? null,
    );
    return toRescheduleEventResponse(response);
  }

  @Patch(':eventId/start-sales')
  async startSales(
    @Param() params: EventIdParamsDto,
    @Body() body: StartSalesDto,
  ) {
    const response = await this.eventsService.startSales(params.eventId, {
      ticketPrice: body?.ticketPrice ?? null,
      salesDeadline: body?.salesDeadline ? new Date(body.salesDeadline) : null,
    });
    return toStartSalesResponse(response);
  }

  @Patch(':eventId/publish')
  async publish(@Param() params: PublishEventParamsDto) {
    const response = await this.eventsService.publishEvent(params.eventId);
    return toPublishEventResponse(response);
  }
}
