import {
  Controller,
  Get,
  Param,
  Patch,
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

  @Patch(':eventId/publish')
  async publish(@Param() params: PublishEventParamsDto) {
    const response = await this.eventsService.publishEvent(params.eventId);
    return toPublishEventResponse(response);
  }
}
