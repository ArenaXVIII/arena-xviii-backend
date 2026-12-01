import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventsController } from './events.controller.js';
import { EventsController as CreateEventsController } from './controllers/events.controller.js';
import { EventsExceptionFilter } from './events-exception.filter.js';
import { EVENTS_REPOSITORY } from './repositories/events.repository.interface.js';
import { InMemoryEventsRepository } from './repositories/in-memory-events.repository.js';
import { EventOrmEntity } from './persistence/event.orm-entity.js';
import { TypeOrmEventsRepository } from './persistence/typeorm-events.repository.js';
import { TicketOrmEntity } from './persistence/ticket.orm-entity.js';
import { TypeOrmTicketsRepository } from './persistence/typeorm-tickets.repository.js';
import { EventsService } from './services/events.service.js';
import { InMemoryTicketsRepository } from './repositories/in-memory-tickets.repository.js';
import { TICKETS_REPOSITORY } from './repositories/tickets.repository.interface.js';
import { TaskOrmEntity } from './persistence/task.orm-entity.js';
import { TypeOrmTasksRepository } from './persistence/typeorm-tasks.repository.js';
import { InMemoryTasksRepository } from './repositories/in-memory-tasks.repository.js';
import { TASKS_REPOSITORY } from './repositories/tasks.repository.interface.js';

const isTestRuntime = process.env.NODE_ENV === 'test';

@Module({
  imports: isTestRuntime
    ? []
    : [TypeOrmModule.forFeature([EventOrmEntity, TicketOrmEntity, TaskOrmEntity])],
  controllers: [EventsController, CreateEventsController],
  providers: [
    EventsService,
    ...(isTestRuntime
      ? [
          InMemoryEventsRepository,
          {
            provide: EVENTS_REPOSITORY,
            useExisting: InMemoryEventsRepository,
          },
          InMemoryTicketsRepository,
          {
            provide: TICKETS_REPOSITORY,
            useExisting: InMemoryTicketsRepository,
          },
          InMemoryTasksRepository,
          {
            provide: TASKS_REPOSITORY,
            useExisting: InMemoryTasksRepository,
          },
        ]
      : [
          TypeOrmEventsRepository,
          {
            provide: EVENTS_REPOSITORY,
            useExisting: TypeOrmEventsRepository,
          },
          TypeOrmTicketsRepository,
          {
            provide: TICKETS_REPOSITORY,
            useExisting: TypeOrmTicketsRepository,
          },
          TypeOrmTasksRepository,
          {
            provide: TASKS_REPOSITORY,
            useExisting: TypeOrmTasksRepository,
          },
        ]),
    EventsExceptionFilter,
  ],
})
export class EventsModule {}
