import { randomUUID } from 'node:crypto';
import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { EventNameChangeNotAllowedException } from '../../../common/exceptions/event-name-change-not-allowed.exception.js';
import { EventNameRequiredException } from '../../../common/exceptions/event-name-required.exception.js';
import { EventAlreadyPublishedException } from '../../../common/exceptions/event-already-published.exception.js';
import { EventNotPlannedException } from '../../../common/exceptions/event-not-planned.exception.js';
import { EventPlanningIncompleteException } from '../../../common/exceptions/event-planning-incomplete.exception.js';

const RENAME_BLOCKED_STATUSES: ReadonlySet<EventStatus> = new Set([
  EventStatus.CANCELLED,
  EventStatus.CLOSED,
]);

export class Event {
  private _name: string;
  private status: EventStatus;
  private updatedAt: Date;

  static create(name: string): Event {
    const normalizedName = name?.trim();

    if (!normalizedName) {
      throw new Error('Event name is required.');
    }

    return new Event(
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
  }

  constructor(
    public readonly eventId: string,
    name: string,
    status: EventStatus | null,
    public readonly date: Date | null = null,
    public readonly location: string | null = null,
    public readonly budget: number | null = null,
    public readonly responsibles: string[] = [],
    public readonly activities: string[] = [],
    public readonly createdAt: Date = new Date(),
    updatedAt: Date = new Date(),
    public readonly deletedAt: Date | null = null,
  ) {
    this._name = name;
    this.status = status ?? EventStatus.PLANNING;
    this.updatedAt = updatedAt;
  }

  get name(): string {
    return this._name;
  }

  public getStatus(): EventStatus {
    return this.status;
  }

  public getUpdatedAt(): Date {
    return this.updatedAt;
  }

  // Caso de uso: Alterar Evento (UC28)
  public rename(newName: string): void {
    const normalizedName = newName?.trim();
    if (!normalizedName) {
      throw new EventNameRequiredException();
    }

    // RN-UC28-03: eventos cancelados ou encerrados nao mudam de nome
    if (RENAME_BLOCKED_STATUSES.has(this.status)) {
      throw new EventNameChangeNotAllowedException();
    }

    if (normalizedName === this._name) {
      return;
    }

    this._name = normalizedName;
    this.updatedAt = new Date();
  }

  // Caso de uso: Divulgar Evento
  public publish(): void {
    if (this.status === EventStatus.PUBLISHED) {
      throw new EventAlreadyPublishedException();
    }

    // Ciclo de vida: apenas Planejado -> Divulgado
    if (this.status !== EventStatus.PLANNED) {
      throw new EventNotPlannedException();
    }

    // RN01: data, local, orçamento, responsáveis e atividades definidos
    const missingFields = this.getMissingPlanningFields();
    if (missingFields.length > 0) {
      throw new EventPlanningIncompleteException(missingFields);
    }

    this.status = EventStatus.PUBLISHED;
    this.updatedAt = new Date();
  }

  private getMissingPlanningFields(): string[] {
    const missing: string[] = [];

    if (!this.date) missing.push('date');
    if (!this.location) missing.push('location');
    if (this.budget === null) missing.push('budget');
    if (this.responsibles.length === 0) missing.push('responsibles');
    if (this.activities.length === 0) missing.push('activities');

    return missing;
  }
}
