import 'dotenv/config';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { CreateEventsTable1794873600000 } from './database/migrations/1794873600000-create-events-table.js';
import { AddTicketSalesToEvents1796342400000 } from './database/migrations/1796342400000-add-ticket-sales-to-events.js';
import { AddRescheduleReasonToEvents1796428800000 } from './database/migrations/1796428800000-add-reschedule-reason-to-events.js';
import { AddCancellationReasonToEvents1796515200000 } from './database/migrations/1796515200000-add-cancellation-reason-to-events.js';
import { CreateTicketsTable1796601600000 } from './database/migrations/1796601600000-create-tickets-table.js';
import { CreateEventTasksTable1796688000000 } from './database/migrations/1796688000000-create-event-tasks-table.js';
import { AddFinancialClosingToEvents1796774400000 } from './database/migrations/1796774400000-add-financial-closing-to-events.js';
import { EventsModule } from './modules/events/events.module.js';

const isTestRuntime = process.env.NODE_ENV === 'test';

function requiredEnvironmentVariable(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

@Module({
  imports: [
    ...(isTestRuntime
      ? []
      : [
          TypeOrmModule.forRootAsync({
            useFactory: () => ({
              type: 'postgres' as const,
              host: requiredEnvironmentVariable('DB_HOST'),
              port: Number(process.env.DB_PORT ?? '5432'),
              username: requiredEnvironmentVariable('DB_USERNAME'),
              password: requiredEnvironmentVariable('DB_PASSWORD'),
              database: requiredEnvironmentVariable('DB_NAME'),
              autoLoadEntities: true,
              synchronize: false,
              migrationsRun: false,
              migrationsTableName: 'migrations',
              migrations: [
        CreateEventsTable1794873600000,
        AddTicketSalesToEvents1796342400000,
        AddRescheduleReasonToEvents1796428800000,
        AddCancellationReasonToEvents1796515200000,
        CreateTicketsTable1796601600000,
        CreateEventTasksTable1796688000000,
        AddFinancialClosingToEvents1796774400000,
      ],
            }),
          }),
        ]),
    EventsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
