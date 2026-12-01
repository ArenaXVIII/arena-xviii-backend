import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DataSource } from 'typeorm';
import { EventStatus } from '../src/common/enum/event-status.enum.js';
import { TicketStatus } from '../src/common/enum/ticket-status.enum.js';
import { TaskStatus } from '../src/common/enum/task-status.enum.js';
import { CreateEventsTable1794873600000 } from '../src/database/migrations/1794873600000-create-events-table.js';
import { AddTicketSalesToEvents1796342400000 } from '../src/database/migrations/1796342400000-add-ticket-sales-to-events.js';
import { AddRescheduleReasonToEvents1796428800000 } from '../src/database/migrations/1796428800000-add-reschedule-reason-to-events.js';
import { AddCancellationReasonToEvents1796515200000 } from '../src/database/migrations/1796515200000-add-cancellation-reason-to-events.js';
import { CreateTicketsTable1796601600000 } from '../src/database/migrations/1796601600000-create-tickets-table.js';
import { Event } from '../src/modules/events/entities/event.entity.js';
import { EventListingDataInconsistencyException } from '../src/modules/events/exceptions/event-listing-data-inconsistency.exception.js';
import { EventMapper } from '../src/modules/events/persistence/event.mapper.js';
import { EventOrmEntity } from '../src/modules/events/persistence/event.orm-entity.js';
import { TypeOrmEventsRepository } from '../src/modules/events/persistence/typeorm-events.repository.js';
import { TicketOrmEntity } from '../src/modules/events/persistence/ticket.orm-entity.js';
import { Ticket } from '../src/modules/events/entities/ticket.entity.js';
import { TypeOrmTicketsRepository } from '../src/modules/events/persistence/typeorm-tickets.repository.js';
import { CreateEventTasksTable1796688000000 } from '../src/database/migrations/1796688000000-create-event-tasks-table.js';
import { Task } from '../src/modules/events/entities/task.entity.js';
import { TaskOrmEntity } from '../src/modules/events/persistence/task.orm-entity.js';
import { TypeOrmTasksRepository } from '../src/modules/events/persistence/typeorm-tasks.repository.js';
import { AddFinancialClosingToEvents1796774400000 } from '../src/database/migrations/1796774400000-add-financial-closing-to-events.js';
import { EventsService } from '../src/modules/events/services/events.service.js';
import { EventHasPendingTicketsException } from '../src/common/exceptions/event-has-pending-tickets.exception.js';

function requiredTestEnvironmentVariable(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

describe('Events PostgreSQL persistence', () => {
  let dataSource: DataSource | undefined;

  beforeAll(async () => {
    const host = requiredTestEnvironmentVariable('TEST_DB_HOST');
    const port = Number(requiredTestEnvironmentVariable('TEST_DB_PORT'));
    const username = requiredTestEnvironmentVariable('TEST_DB_USERNAME');
    const password = requiredTestEnvironmentVariable('TEST_DB_PASSWORD');
    const database = requiredTestEnvironmentVariable('TEST_DB_NAME');

    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error('TEST_DB_PORT must be a valid TCP port.');
    }
    if (database === process.env.DB_NAME) {
      throw new Error('TEST_DB_NAME must differ from DB_NAME.');
    }
    if (username === process.env.DB_USERNAME) {
      throw new Error('TEST_DB_USERNAME must differ from DB_USERNAME.');
    }
    if (password === process.env.DB_PASSWORD) {
      throw new Error('TEST_DB_PASSWORD must differ from DB_PASSWORD.');
    }
    if (/prod/i.test(database)) {
      throw new Error(
        'PostgreSQL integration tests cannot target a production database.',
      );
    }
    if (!/(^|[_-])test($|[_-])/i.test(database)) {
      throw new Error('TEST_DB_NAME must identify an isolated test database.');
    }

    dataSource = new DataSource({
      type: 'postgres',
      host,
      port,
      username,
      password,
      database,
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

    try {
      await dataSource.initialize();
      const [identity] = await dataSource.query(
        'SELECT current_database() AS name, current_user AS username, inet_server_port() AS server_port',
      );

      expect(identity.name).toBe(database);
      expect(identity.username).toBe(username);
      expect(port).toBeGreaterThan(0);
      expect(Number(identity.server_port)).toBeGreaterThan(0);
      await dataSource.runMigrations();
    } catch (error) {
      if (dataSource.isInitialized) {
        await dataSource.destroy();
      }
      throw error;
    }
  });

  afterAll(async () => {
    if (dataSource?.isInitialized) {
      await dataSource.destroy();
    }
  });

  it('saves and reads an event using the TypeORM adapter and the verified test database', async () => {
    if (!dataSource?.isInitialized) {
      throw new Error('The PostgreSQL test DataSource was not initialized.');
    }

    const now = new Date();
    const event = new Event(
      randomUUID(),
      'Material 09 PostgreSQL integration event',
      EventStatus.PLANNING,
      new Date('2026-11-20T18:00:00.000Z'),
      'UTFPR Medianeira',
      1250.5,
      ['responsible-material-09'],
      ['integration-check'],
      now,
      now,
      null,
    );
    const repository = new TypeOrmEventsRepository(
      dataSource.getRepository(EventOrmEntity),
    );

    const savedEvent = await repository.save(event);
    const [persisted] = await dataSource.query(
      'SELECT * FROM "events" WHERE "eventId" = $1',
      [event.eventId],
    );
    const persistedDomainEvent = EventMapper.toDomain(
      persisted as EventOrmEntity,
    );

    expect(savedEvent.eventId).toBe(event.eventId);
    expect(persistedDomainEvent.eventId).toBe(event.eventId);
    expect(persistedDomainEvent.name).toBe(event.name);
    expect(persistedDomainEvent.getStatus()).toBe(EventStatus.PLANNING);
    expect(persistedDomainEvent.date?.toISOString()).toBe(
      event.date?.toISOString(),
    );
    expect(persistedDomainEvent.location).toBe(event.location);
    expect(persistedDomainEvent.budget).toBe(event.budget);
    expect(persistedDomainEvent.responsibles).toEqual(event.responsibles);
    expect(persistedDomainEvent.activities).toEqual(event.activities);
    expect(persistedDomainEvent.createdAt.toISOString()).toBe(
      event.createdAt.toISOString(),
    );
    expect(persistedDomainEvent.getUpdatedAt().toISOString()).toBe(
      event.getUpdatedAt().toISOString(),
    );
    expect(persistedDomainEvent.deletedAt).toBeNull();
  });

  it('lists filtered published events in stable order using isolated fixtures', async () => {
    if (!dataSource?.isInitialized) {
      throw new Error('The PostgreSQL test DataSource was not initialized.');
    }

    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const repository = new TypeOrmEventsRepository(
        queryRunner.manager.getRepository(EventOrmEntity),
      );
      const token = `UC26 ${randomUUID()}`;
      const sameDate = new Date('2026-11-24T18:00:00.000Z');
      const pastDate = new Date('2025-11-24T18:00:00.000Z');
      const [firstTieId, secondTieId, inOrganizationId] = [
        randomUUID(),
        randomUUID(),
        randomUUID(),
      ].sort();
      const fixtures = [
        new Event(
          firstTieId,
          `${token} first tie`,
          EventStatus.PUBLISHED,
          sameDate,
          'UTFPR Medianeira',
        ),
        new Event(
          secondTieId,
          `${token} second tie`,
          EventStatus.PUBLISHED,
          sameDate,
          'UTFPR Medianeira',
        ),
        new Event(
          randomUUID(),
          `${token} past event`,
          EventStatus.PUBLISHED,
          pastDate,
          'UTFPR Medianeira',
        ),
        new Event(
          randomUUID(),
          `${token} planned`,
          EventStatus.PLANNED,
          sameDate,
          'UTFPR Medianeira',
        ),
        new Event(
          inOrganizationId,
          `${token} in organization`,
          EventStatus.IN_ORGANIZATION,
          sameDate,
          'UTFPR Medianeira',
        ),
        new Event(
          randomUUID(),
          `${token} deleted`,
          EventStatus.PUBLISHED,
          sameDate,
          'UTFPR Medianeira',
          null,
          [],
          [],
          new Date(),
          new Date(),
          new Date(),
        ),
      ];

      for (const fixture of fixtures) {
        await repository.save(fixture);
      }

      const firstPage = await repository.listPublishedEvents({
        page: 1,
        limit: 2,
        name: token.toUpperCase(),
      });
      const secondPage = await repository.listPublishedEvents({
        page: 2,
        limit: 2,
        name: token,
      });

      // Decisao de 2026-12-01: in_organization tambem e publico.
      expect(firstPage.total).toBe(4);
      expect(firstPage.items.map(({ eventId }) => eventId)).toEqual([
        fixtures[2].eventId,
        firstTieId,
      ]);
      expect(secondPage.total).toBe(4);
      expect(secondPage.items.map(({ eventId }) => eventId)).toEqual([
        secondTieId,
        inOrganizationId,
      ]);
    } finally {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
    }
  });

  it.each([
    ['date', null, 'UTFPR Medianeira'],
    ['location', new Date('2026-11-24T18:00:00.000Z'), null],
  ] as const)(
    'rejects eligible fixtures with null %s before applying pagination',
    async (_field, date, location) => {
      if (!dataSource?.isInitialized) {
        throw new Error('The PostgreSQL test DataSource was not initialized.');
      }

      const queryRunner = dataSource.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();

      try {
        const repository = new TypeOrmEventsRepository(
          queryRunner.manager.getRepository(EventOrmEntity),
        );
        const token = `UC26 inconsistent ${randomUUID()}`;
        const valid = new Event(
          randomUUID(),
          `${token} valid`,
          EventStatus.PUBLISHED,
          new Date('2025-01-01T00:00:00.000Z'),
          'UTFPR Medianeira',
        );
        const inconsistent = new Event(
          randomUUID(),
          `${token} inconsistent`,
          EventStatus.PUBLISHED,
          date,
          location,
        );
        await repository.save(valid);
        await repository.save(inconsistent);

        await expect(
          repository.listPublishedEvents({
            page: 1,
            limit: 1,
            name: token,
          }),
        ).rejects.toBeInstanceOf(
          EventListingDataInconsistencyException,
        );
      } finally {
        await queryRunner.rollbackTransaction();
        await queryRunner.release();
      }
    },
  );

  it('UC27: finds only published, non-deleted events by identifier using isolated fixtures', async () => {
    if (!dataSource?.isInitialized) {
      throw new Error('The PostgreSQL test DataSource was not initialized.');
    }

    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const repository = new TypeOrmEventsRepository(
        queryRunner.manager.getRepository(EventOrmEntity),
      );
      const date = new Date('2026-11-24T18:00:00.000Z');
      const published = new Event(
        randomUUID(),
        'UC27 published',
        EventStatus.PUBLISHED,
        date,
        'UTFPR Medianeira',
      );
      const planned = new Event(
        randomUUID(),
        'UC27 planned',
        EventStatus.PLANNED,
        date,
        'UTFPR Medianeira',
      );
      const deleted = new Event(
        randomUUID(),
        'UC27 deleted',
        EventStatus.PUBLISHED,
        date,
        'UTFPR Medianeira',
        null,
        [],
        [],
        new Date(),
        new Date(),
        new Date(),
      );
      for (const fixture of [published, planned, deleted]) {
        await repository.save(fixture);
      }

      const found = await repository.findPublishedEventById(
        published.eventId,
      );
      expect(found?.eventId).toBe(published.eventId);
      expect(found?.getStatus()).toBe(EventStatus.PUBLISHED);
      await expect(
        repository.findPublishedEventById(planned.eventId),
      ).resolves.toBeNull();
      await expect(
        repository.findPublishedEventById(deleted.eventId),
      ).resolves.toBeNull();
      await expect(
        repository.findPublishedEventById(randomUUID()),
      ).resolves.toBeNull();
    } finally {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
    }
  });

  it('UC28: renaming updates only name and updatedAt in the same row', async () => {
    if (!dataSource?.isInitialized) {
      throw new Error('The PostgreSQL test DataSource was not initialized.');
    }

    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const repository = new TypeOrmEventsRepository(
        queryRunner.manager.getRepository(EventOrmEntity),
      );
      const stamp = new Date('2026-01-01T00:00:00.000Z');
      const original = new Event(
        randomUUID(),
        'UC28 original',
        EventStatus.PLANNED,
        new Date('2026-11-24T18:00:00.000Z'),
        'UTFPR Medianeira',
        1250.5,
        ['responsible-uc28'],
        ['activity-uc28'],
        stamp,
        stamp,
        null,
      );
      await repository.save(original);

      const loaded = await repository.findEventById(original.eventId);
      loaded!.rename('  UC28 renamed  ');
      await repository.save(loaded!);

      const rows = await queryRunner.query(
        'SELECT * FROM "events" WHERE "eventId" = $1',
        [original.eventId],
      );
      expect(rows).toHaveLength(1);
      const stored = EventMapper.toDomain(rows[0] as EventOrmEntity);
      expect(stored.name).toBe('UC28 renamed');
      expect(stored.getUpdatedAt().getTime()).toBeGreaterThan(stamp.getTime());
      expect(stored.getStatus()).toBe(EventStatus.PLANNED);
      expect(stored.date?.toISOString()).toBe('2026-11-24T18:00:00.000Z');
      expect(stored.location).toBe('UTFPR Medianeira');
      expect(stored.budget).toBe(1250.5);
      expect(stored.responsibles).toEqual(['responsible-uc28']);
      expect(stored.activities).toEqual(['activity-uc28']);
      expect(stored.createdAt.toISOString()).toBe(stamp.toISOString());
      expect(stored.deletedAt).toBeNull();
    } finally {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
    }
  });

  it('UC02: defining the planning persists all planning fields and the planned status', async () => {
    if (!dataSource?.isInitialized) {
      throw new Error('The PostgreSQL test DataSource was not initialized.');
    }

    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const repository = new TypeOrmEventsRepository(
        queryRunner.manager.getRepository(EventOrmEntity),
      );
      const created = Event.create('UC02 planning');
      await repository.save(created);

      const loaded = await repository.findEventById(created.eventId);
      loaded!.definePlanning({
        date: new Date('2099-11-24T18:00:00.000Z'),
        location: 'Ginásio UTFPR',
        budget: 1234.56,
        responsibles: ['Diretoria'],
        activities: ['Futsal', 'Vôlei'],
      });
      await repository.save(loaded!);

      const rows = await queryRunner.query(
        'SELECT * FROM "events" WHERE "eventId" = $1',
        [created.eventId],
      );
      expect(rows).toHaveLength(1);
      const stored = EventMapper.toDomain(rows[0] as EventOrmEntity);
      expect(stored.getStatus()).toBe(EventStatus.PLANNED);
      expect(stored.name).toBe('UC02 planning');
      expect(stored.date?.toISOString()).toBe('2099-11-24T18:00:00.000Z');
      expect(stored.location).toBe('Ginásio UTFPR');
      expect(stored.budget).toBe(1234.56);
      expect(stored.responsibles).toEqual(['Diretoria']);
      expect(stored.activities).toEqual(['Futsal', 'Vôlei']);

      stored.publish();
      expect(stored.getStatus()).toBe(EventStatus.PUBLISHED);

      // UC04: iniciar vendas persiste in_organization, preco e prazo
      await repository.save(stored);
      const published = await repository.findEventById(created.eventId);
      expect(published?.ticketPrice).toBeNull();
      expect(published?.salesDeadline).toBeNull();
      published!.startSales({
        ticketPrice: 25.5,
        salesDeadline: new Date('2099-11-23T23:59:00.000Z'),
      });
      await repository.save(published!);
      const [afterSales] = await queryRunner.query(
        'SELECT * FROM "events" WHERE "eventId" = $1',
        [created.eventId],
      );
      expect(afterSales.status).toBe(EventStatus.IN_ORGANIZATION);
      const sold = EventMapper.toDomain(afterSales as EventOrmEntity);
      expect(sold.ticketPrice).toBe(25.5);
      expect(sold.salesDeadline?.toISOString()).toBe('2099-11-23T23:59:00.000Z');
      // Decisao de 2026-12-01: in_organization continua visivel na busca publica.
      const visible = await repository.findPublishedEventById(created.eventId);
      expect(visible?.getStatus()).toBe(EventStatus.IN_ORGANIZATION);

      // UC08: remarcar persiste rescheduled e o motivo
      expect(visible?.rescheduleReason).toBeNull();
      visible!.reschedule('venue');
      await repository.save(visible!);
      const [afterReschedule] = await queryRunner.query(
        'SELECT * FROM "events" WHERE "eventId" = $1',
        [created.eventId],
      );
      expect(afterReschedule.status).toBe(EventStatus.RESCHEDULED);
      expect(afterReschedule.rescheduleReason).toBe('venue');
      expect(
        EventMapper.toDomain(afterReschedule as EventOrmEntity).ticketPrice,
      ).toBe(25.5);
      await expect(
        repository.findPublishedEventById(created.eventId),
      ).resolves.toBeNull();

      // A coluna so aceita clima ou local (CHECK da migration).
      await queryRunner.query('SAVEPOINT uc08_check');
      await expect(
        queryRunner.query(
          'UPDATE "events" SET "rescheduleReason" = $1 WHERE "eventId" = $2',
          ['money', created.eventId],
        ),
      ).rejects.toThrow();
      await queryRunner.query('ROLLBACK TO SAVEPOINT uc08_check');
    } finally {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
    }
  });

  it('UC09: cancelling persists cancelled and the reason; the column only accepts RN06 reasons', async () => {
    if (!dataSource?.isInitialized) {
      throw new Error('The PostgreSQL test DataSource was not initialized.');
    }

    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const repository = new TypeOrmEventsRepository(
        queryRunner.manager.getRepository(EventOrmEntity),
      );
      const selling = new Event(
        randomUUID(),
        'UC09 selling',
        EventStatus.IN_ORGANIZATION,
        new Date('2099-06-01T18:00:00.000Z'),
        'Ginásio UTFPR',
        5000,
        ['Diretoria'],
        ['Futsal'],
        new Date(),
        new Date(),
        null,
        25,
        new Date('2099-05-31T23:59:00.000Z'),
      );
      await repository.save(selling);

      const loaded = await repository.findEventById(selling.eventId);
      expect(loaded?.cancellationReason).toBeNull();
      loaded!.cancel('supplier');
      await repository.save(loaded!);

      const [row] = await queryRunner.query(
        'SELECT * FROM "events" WHERE "eventId" = $1',
        [selling.eventId],
      );
      expect(row.status).toBe(EventStatus.CANCELLED);
      expect(row.cancellationReason).toBe('supplier');
      expect(EventMapper.toDomain(row as EventOrmEntity).ticketPrice).toBe(25);
      await expect(
        repository.findPublishedEventById(selling.eventId),
      ).resolves.toBeNull();

      await queryRunner.query('SAVEPOINT uc09_check');
      await expect(
        queryRunner.query(
          'UPDATE "events" SET "cancellationReason" = $1 WHERE "eventId" = $2',
          ['weather', selling.eventId],
        ),
      ).rejects.toThrow();
      await queryRunner.query('ROLLBACK TO SAVEPOINT uc09_check');
    } finally {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
    }
  });

  it('UC10: registering a held event persists held inside the test transaction', async () => {
    if (!dataSource?.isInitialized) {
      throw new Error('The PostgreSQL test DataSource was not initialized.');
    }

    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const repository = new TypeOrmEventsRepository(
        queryRunner.manager.getRepository(EventOrmEntity),
      );
      const now = new Date();
      const event = new Event(
        randomUUID(),
        'UC10 held',
        EventStatus.IN_ORGANIZATION,
        new Date(now.getTime() - 60_000),
        'Ginásio UTFPR',
        5000,
        ['Diretoria'],
        ['Futsal'],
        now,
        now,
        null,
        25,
        new Date(now.getTime() - 120_000),
      );
      await repository.save(event);

      const loaded = await repository.findEventById(event.eventId);
      expect(loaded?.getStatus()).toBe(EventStatus.IN_ORGANIZATION);
      loaded!.registerEventHeld(now);
      await repository.save(loaded!);

      const [row] = await queryRunner.query(
        'SELECT * FROM "events" WHERE "eventId" = $1',
        [event.eventId],
      );
      expect(row.status).toBe(EventStatus.HELD);
      expect(EventMapper.toDomain(row as EventOrmEntity).getStatus()).toBe(
        EventStatus.HELD,
      );
    } finally {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
    }
  });

  it('UC05: stores a pending ticket with its event inside the test transaction', async () => {
    if (!dataSource?.isInitialized) {
      throw new Error('The PostgreSQL test DataSource was not initialized.');
    }

    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const eventRepository = new TypeOrmEventsRepository(
        queryRunner.manager.getRepository(EventOrmEntity),
      );
      const now = new Date();
      const event = new Event(
        randomUUID(),
        'UC05 open for tickets',
        EventStatus.IN_ORGANIZATION,
        new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
        'Ginásio UTFPR',
        5000,
        ['Diretoria'],
        ['Futsal'],
        now,
        now,
        null,
        25,
        new Date(now.getTime() + 24 * 60 * 60 * 1000),
      );
      await eventRepository.save(event);

      const ticketId = randomUUID();
      await queryRunner.query(
        `INSERT INTO "tickets" ("ticketId", "eventId", "name", "email", "status", "paymentAmount", "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          ticketId,
          event.eventId,
          'Ana Pessoa',
          'ana@example.com',
          'pending',
          null,
          now,
          now,
        ],
      );

      const [row] = await queryRunner.query(
        'SELECT * FROM "tickets" WHERE "ticketId" = $1',
        [ticketId],
      );
      expect(row.eventId).toBe(event.eventId);
      expect(row.status).toBe('pending');
      expect(row.paymentAmount).toBeNull();
    } finally {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
    }
  });

  it('UC06: confirms a pending ticket and persists status and payment amount', async () => {
    if (!dataSource?.isInitialized) {
      throw new Error('The PostgreSQL test DataSource was not initialized.');
    }

    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const eventRepository = new TypeOrmEventsRepository(
        queryRunner.manager.getRepository(EventOrmEntity),
      );
      const ticketRepository = new TypeOrmTicketsRepository(
        queryRunner.manager.getRepository(TicketOrmEntity),
      );
      const now = new Date();
      const event = new Event(
        randomUUID(),
        'UC06 paid ticket',
        EventStatus.IN_ORGANIZATION,
        new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
        'Ginásio UTFPR',
        5000,
        ['Diretoria'],
        ['Futsal'],
        now,
        now,
        null,
        25,
        new Date(now.getTime() + 24 * 60 * 60 * 1000),
      );
      await eventRepository.save(event);

      const ticket = Ticket.create(
        event.eventId,
        'Ana Pessoa',
        'ana@example.com',
      );
      await ticketRepository.save(ticket);
      ticket.confirm(25);
      await ticketRepository.save(ticket);

      const stored = await ticketRepository.findById(ticket.ticketId);
      expect(stored?.getStatus()).toBe(TicketStatus.CONFIRMED);
      expect(stored?.paymentAmount).toBe(25);
    } finally {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
    }
  });

  it('UC07: persists task creation and completion inside the test transaction', async () => {
    if (!dataSource?.isInitialized) {
      throw new Error('The PostgreSQL test DataSource was not initialized.');
    }

    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const eventRepository = new TypeOrmEventsRepository(
        queryRunner.manager.getRepository(EventOrmEntity),
      );
      const taskRepository = new TypeOrmTasksRepository(
        queryRunner.manager.getRepository(TaskOrmEntity),
      );
      const now = new Date();
      const event = new Event(
        randomUUID(),
        'UC07 event tasks',
        EventStatus.IN_ORGANIZATION,
        new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
        'Ginasio UTFPR',
        5000,
        ['Diretoria'],
        ['Futsal'],
        now,
        now,
        null,
        25,
        new Date(now.getTime() + 24 * 60 * 60 * 1000),
      );
      await eventRepository.save(event);

      const task = Task.create(event.eventId, 'Reservar ginasio', null);
      await taskRepository.save(task);
      task.complete();
      await taskRepository.save(task);

      const stored = await taskRepository.findById(task.taskId);
      expect(stored?.getStatus()).toBe(TaskStatus.DONE);
      expect(stored?.eventId).toBe(event.eventId);
      expect(stored?.responsible).toBeNull();
    } finally {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
    }
  });

  it('UC11: persists closing totals and closed status inside the test transaction', async () => {
    if (!dataSource?.isInitialized) {
      throw new Error('The PostgreSQL test DataSource was not initialized.');
    }

    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const eventRepository = new TypeOrmEventsRepository(
        queryRunner.manager.getRepository(EventOrmEntity),
      );
      const ticketRepository = new TypeOrmTicketsRepository(
        queryRunner.manager.getRepository(TicketOrmEntity),
      );
      const now = new Date();
      const event = new Event(
        randomUUID(),
        'UC11 financial closing',
        EventStatus.HELD,
        now,
        'Ginasio UTFPR',
        5000,
        ['Diretoria'],
        ['Futsal'],
        now,
        now,
        null,
        25,
        now,
      );
      await eventRepository.save(event);

      const ticket = Ticket.create(
        event.eventId,
        'Ana Pessoa',
        'ana@example.com',
      );
      ticket.confirm(25);
      await ticketRepository.save(ticket);

      const service = new EventsService(eventRepository, ticketRepository);
      const result = await service.closeEventFinancially(event.eventId, 5);
      const stored = await eventRepository.findEventById(event.eventId);

      expect(result.ticketRevenue).toBe(25);
      expect(result.financialResult).toBe(20);
      expect(stored?.getStatus()).toBe(EventStatus.CLOSED);
      expect(stored?.ticketRevenue).toBe(25);
      expect(stored?.expensesTotal).toBe(5);
      expect(stored?.financialResult).toBe(20);
    } finally {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
    }
  });

  it('UC11: pending tickets prevent closure without persisting an event change', async () => {
    if (!dataSource?.isInitialized) {
      throw new Error('The PostgreSQL test DataSource was not initialized.');
    }

    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const eventRepository = new TypeOrmEventsRepository(
        queryRunner.manager.getRepository(EventOrmEntity),
      );
      const ticketRepository = new TypeOrmTicketsRepository(
        queryRunner.manager.getRepository(TicketOrmEntity),
      );
      const now = new Date();
      const event = new Event(
        randomUUID(),
        'UC11 pending ticket',
        EventStatus.HELD,
        now,
        'Ginasio UTFPR',
        5000,
        ['Diretoria'],
        ['Futsal'],
        now,
        now,
        null,
        25,
        now,
      );
      await eventRepository.save(event);
      await ticketRepository.save(
        Ticket.create(event.eventId, 'Ana Pessoa', 'ana@example.com'),
      );

      const service = new EventsService(eventRepository, ticketRepository);
      await expect(
        service.closeEventFinancially(event.eventId, 5),
      ).rejects.toBeInstanceOf(EventHasPendingTicketsException);
      const stored = await eventRepository.findEventById(event.eventId);
      expect(stored?.getStatus()).toBe(EventStatus.HELD);
      expect(stored?.financialResult).toBeNull();
    } finally {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
    }
  });
});
