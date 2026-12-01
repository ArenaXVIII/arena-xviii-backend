import 'dotenv/config';
import { DataSource } from 'typeorm';
import { CreateEventsTable1794873600000 } from './migrations/1794873600000-create-events-table.js';
import { AddTicketSalesToEvents1796342400000 } from './migrations/1796342400000-add-ticket-sales-to-events.js';
import { AddRescheduleReasonToEvents1796428800000 } from './migrations/1796428800000-add-reschedule-reason-to-events.js';
import { AddCancellationReasonToEvents1796515200000 } from './migrations/1796515200000-add-cancellation-reason-to-events.js';
import { CreateTicketsTable1796601600000 } from './migrations/1796601600000-create-tickets-table.js';
import { CreateEventTasksTable1796688000000 } from './migrations/1796688000000-create-event-tasks-table.js';
import { AddFinancialClosingToEvents1796774400000 } from './migrations/1796774400000-add-financial-closing-to-events.js';
import { EventOrmEntity } from '../modules/events/persistence/event.orm-entity.js';
import { TicketOrmEntity } from '../modules/events/persistence/ticket.orm-entity.js';
import { TaskOrmEntity } from '../modules/events/persistence/task.orm-entity.js';

function requiredEnvironmentVariable(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

const dataSource = new DataSource({
  type: 'postgres',
  host: requiredEnvironmentVariable('DB_HOST'),
  port: Number(process.env.DB_PORT ?? '5432'),
  username: requiredEnvironmentVariable('DB_USERNAME'),
  password: requiredEnvironmentVariable('DB_PASSWORD'),
  database: requiredEnvironmentVariable('DB_NAME'),
  entities: [EventOrmEntity, TicketOrmEntity, TaskOrmEntity],
  migrations: [
        CreateEventsTable1794873600000,
        AddTicketSalesToEvents1796342400000,
        AddRescheduleReasonToEvents1796428800000,
        AddCancellationReasonToEvents1796515200000,
        CreateTicketsTable1796601600000,
        CreateEventTasksTable1796688000000,
        AddFinancialClosingToEvents1796774400000,
      ],
  migrationsTableName: 'migrations',
  synchronize: false,
});

export default dataSource;
