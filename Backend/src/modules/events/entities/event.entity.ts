import { randomUUID } from 'node:crypto';
import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { CancellationReason } from '../../../common/enum/cancellation-reason.enum.js';
import { EventInvalidCancellationReasonException } from '../../../common/exceptions/event-invalid-cancellation-reason.exception.js';
import { EventNotCancellableException } from '../../../common/exceptions/event-not-cancellable.exception.js';
import { RescheduleReason } from '../../../common/enum/reschedule-reason.enum.js';
import { EventInvalidRescheduleReasonException } from '../../../common/exceptions/event-invalid-reschedule-reason.exception.js';
import { EventNotInOrganizationException } from '../../../common/exceptions/event-not-in-organization.exception.js';
import { EventDateNotReachedException } from '../../../common/exceptions/event-date-not-reached.exception.js';
import { EventNotReadyToBeHeldException } from '../../../common/exceptions/event-not-ready-to-be-held.exception.js';
import { EventTicketRegistrationNotAllowedException } from '../../../common/exceptions/event-ticket-registration-not-allowed.exception.js';
import { EventTicketSalesClosedException } from '../../../common/exceptions/event-ticket-sales-closed.exception.js';
import { EventInvalidBudgetException } from '../../../common/exceptions/event-invalid-budget.exception.js';
import { EventNameChangeNotAllowedException } from '../../../common/exceptions/event-name-change-not-allowed.exception.js';
import { EventNameRequiredException } from '../../../common/exceptions/event-name-required.exception.js';
import { EventAlreadyPublishedException } from '../../../common/exceptions/event-already-published.exception.js';
import { EventInvalidSalesDeadlineException } from '../../../common/exceptions/event-invalid-sales-deadline.exception.js';
import { EventInvalidTicketPriceException } from '../../../common/exceptions/event-invalid-ticket-price.exception.js';
import { EventSalesMissingFieldsException } from '../../../common/exceptions/event-sales-missing-fields.exception.js';
import { EventNotPublishedException } from '../../../common/exceptions/event-not-published.exception.js';
import { EventNotPlannedException } from '../../../common/exceptions/event-not-planned.exception.js';
import { EventPlanningIncompleteException } from '../../../common/exceptions/event-planning-incomplete.exception.js';
import { EventPlanningMissingFieldsException } from '../../../common/exceptions/event-planning-missing-fields.exception.js';
import { EventPlanningNotAllowedException } from '../../../common/exceptions/event-planning-not-allowed.exception.js';
import { EventRescheduleRequiresNewDateException } from '../../../common/exceptions/event-reschedule-requires-new-date.exception.js';
import { EventTasksNotAllowedException } from '../../../common/exceptions/event-tasks-not-allowed.exception.js';
import { EventFinancialClosingNotAllowedException } from '../../../common/exceptions/event-financial-closing-not-allowed.exception.js';
import { EventFinancialClosingMissingFieldsException } from '../../../common/exceptions/event-financial-closing-missing-fields.exception.js';
import { EventInvalidFinancialAmountException } from '../../../common/exceptions/event-invalid-financial-amount.exception.js';

const RENAME_BLOCKED_STATUSES: ReadonlySet<EventStatus> = new Set([
  EventStatus.CANCELLED,
  EventStatus.CLOSED,
]);

// RN-UC02-01: somente Planejamento ou Remarcado podem ter o planejamento definido
const PLANNABLE_STATUSES: ReadonlySet<EventStatus> = new Set([
  EventStatus.PLANNING,
  EventStatus.RESCHEDULED,
]);

export interface EventPlanningData {
  date: Date | null;
  location: string | null;
  budget: number | null;
  responsibles: string[];
  activities: string[];
}

export interface EventSalesData {
  ticketPrice: number | null;
  salesDeadline: Date | null;
}

export class Event {
  private _name: string;
  private status: EventStatus;
  private _date: Date | null;
  private _location: string | null;
  private _budget: number | null;
  private _responsibles: string[];
  private _activities: string[];
  private updatedAt: Date;
  private _ticketPrice: number | null;
  private _salesDeadline: Date | null;
  private _rescheduleReason: RescheduleReason | null;
  private _cancellationReason: CancellationReason | null;
  private _ticketRevenue: number | null;
  private _expensesTotal: number | null;
  private _financialResult: number | null;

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
    date: Date | null = null,
    location: string | null = null,
    budget: number | null = null,
    responsibles: string[] = [],
    activities: string[] = [],
    public readonly createdAt: Date = new Date(),
    updatedAt: Date = new Date(),
    public readonly deletedAt: Date | null = null,
    ticketPrice: number | null = null,
    salesDeadline: Date | null = null,
    rescheduleReason: RescheduleReason | null = null,
    cancellationReason: CancellationReason | null = null,
    ticketRevenue: number | null = null,
    expensesTotal: number | null = null,
    financialResult: number | null = null,
  ) {
    this._name = name;
    this.status = status ?? EventStatus.PLANNING;
    this._date = date;
    this._location = location;
    this._budget = budget;
    this._responsibles = responsibles;
    this._activities = activities;
    this.updatedAt = updatedAt;
    this._ticketPrice = ticketPrice;
    this._salesDeadline = salesDeadline;
    this._rescheduleReason = rescheduleReason;
    this._cancellationReason = cancellationReason;
    this._ticketRevenue = ticketRevenue;
    this._expensesTotal = expensesTotal;
    this._financialResult = financialResult;
  }

  get cancellationReason(): CancellationReason | null {
    return this._cancellationReason;
  }

  get ticketRevenue(): number | null {
    return this._ticketRevenue;
  }

  get expensesTotal(): number | null {
    return this._expensesTotal;
  }

  get financialResult(): number | null {
    return this._financialResult;
  }

  get rescheduleReason(): RescheduleReason | null {
    return this._rescheduleReason;
  }

  get ticketPrice(): number | null {
    return this._ticketPrice;
  }

  get salesDeadline(): Date | null {
    return this._salesDeadline;
  }

  get name(): string {
    return this._name;
  }

  get date(): Date | null {
    return this._date;
  }

  get location(): string | null {
    return this._location;
  }

  get budget(): number | null {
    return this._budget;
  }

  get responsibles(): string[] {
    return this._responsibles;
  }

  get activities(): string[] {
    return this._activities;
  }

  public getStatus(): EventStatus {
    return this.status;
  }

  public getUpdatedAt(): Date {
    return this.updatedAt;
  }

  // Caso de uso: Definir Planejamento do Evento (UC02)
  public definePlanning(data: EventPlanningData): void {
    if (!PLANNABLE_STATUSES.has(this.status)) {
      throw new EventPlanningNotAllowedException();
    }

    const location = data.location?.trim() || null;
    const responsibles = Event.normalizeList(data.responsibles);
    const activities = Event.normalizeList(data.activities);

    // RN-UC02-02 / FA03: planejamento so e aceito completo
    const missing: string[] = [];
    if (!data.date) missing.push('date');
    if (!location) missing.push('location');
    if (data.budget === null || data.budget === undefined) missing.push('budget');
    if (responsibles.length === 0) missing.push('responsibles');
    if (activities.length === 0) missing.push('activities');
    if (missing.length > 0) {
      throw new EventPlanningMissingFieldsException(missing);
    }

    // RN-UC02-04: Valor Monetario (finito, >= 0, ate 2 casas decimais)
    if (!Event.isValidMonetaryAmount(data.budget!)) {
      throw new EventInvalidBudgetException();
    }

    // RN-UC02-03 / FA04: remarcado exige data nova
    if (
      this.status === EventStatus.RESCHEDULED &&
      this._date !== null &&
      this._date.getTime() === data.date!.getTime()
    ) {
      throw new EventRescheduleRequiresNewDateException();
    }

    this._date = new Date(data.date!.getTime());
    this._location = location;
    this._budget = data.budget;
    this._responsibles = responsibles;
    this._activities = activities;
    this.status = EventStatus.PLANNED;
    this.updatedAt = new Date();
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

  // Caso de uso: Cancelar Evento (UC09). Cancelado e estado final (RN-UC09-03).
  public cancel(reason: string | null): void {
    // RN-UC09-01: somente Em Organizacao -> Cancelado
    if (this.status !== EventStatus.IN_ORGANIZATION) {
      throw new EventNotCancellableException();
    }

    // RN06 / RN-UC09-02: motivo obrigatorio entre os previstos
    const validReasons: readonly string[] = Object.values(CancellationReason);
    if (!reason || !validReasons.includes(reason)) {
      throw new EventInvalidCancellationReasonException();
    }

    this._cancellationReason = reason as CancellationReason;
    this.status = EventStatus.CANCELLED;
    this.updatedAt = new Date();
  }

  // Caso de uso: Registrar Realizacao do Evento (UC10).
  public registerEventHeld(now: Date = new Date()): void {
    if (this.status !== EventStatus.IN_ORGANIZATION) {
      throw new EventNotReadyToBeHeldException();
    }

    if (this._date === null || now.getTime() < this._date.getTime()) {
      throw new EventDateNotReachedException();
    }

    this.status = EventStatus.HELD;
    this.updatedAt = new Date();
  }

  public assertTicketRegistrationAllowed(now: Date = new Date()): void {
    if (
      this.status !== EventStatus.IN_ORGANIZATION ||
      this._ticketPrice === null ||
      this._salesDeadline === null
    ) {
      throw new EventTicketRegistrationNotAllowedException();
    }

    if (now.getTime() > this._salesDeadline.getTime()) {
      throw new EventTicketSalesClosedException();
    }
  }

  public assertTasksAllowed(): void {
    if (this.status !== EventStatus.IN_ORGANIZATION) {
      throw new EventTasksNotAllowedException();
    }
  }

  public assertFinancialClosingAllowed(): void {
    if (this.status !== EventStatus.HELD) {
      throw new EventFinancialClosingNotAllowedException();
    }
  }

  public closeFinancially(
    ticketRevenue: number,
    expensesTotal: number | null,
  ): void {
    this.assertFinancialClosingAllowed();

    if (expensesTotal === null || expensesTotal === undefined) {
      throw new EventFinancialClosingMissingFieldsException([
        'expensesTotal',
      ]);
    }

    if (
      !Event.isValidMonetaryAmount(ticketRevenue) ||
      !Event.isValidMonetaryAmount(expensesTotal)
    ) {
      throw new EventInvalidFinancialAmountException();
    }

    const resultInCents =
      Math.round(ticketRevenue * 100) - Math.round(expensesTotal * 100);
    this._ticketRevenue = ticketRevenue;
    this._expensesTotal = expensesTotal;
    this._financialResult = resultInCents / 100;
    this.status = EventStatus.CLOSED;
    this.updatedAt = new Date();
  }

  // Caso de uso: Remarcar Evento (UC08)
  public reschedule(reason: string | null): void {
    // RN-UC08-01: somente Em Organizacao -> Remarcado
    if (this.status !== EventStatus.IN_ORGANIZATION) {
      throw new EventNotInOrganizationException();
    }

    // RN03 / RN-UC08-02: motivo obrigatorio, clima ou local
    const validReasons: readonly string[] = Object.values(RescheduleReason);
    if (!reason || !validReasons.includes(reason)) {
      throw new EventInvalidRescheduleReasonException();
    }

    this._rescheduleReason = reason as RescheduleReason;
    this.status = EventStatus.RESCHEDULED;
    this.updatedAt = new Date();
  }

  // Caso de uso: Iniciar Vendas/Inscricoes (UC04)
  public startSales(data: EventSalesData, now: Date = new Date()): void {
    // RN-UC04-01: somente Divulgado -> Em Organizacao
    if (this.status !== EventStatus.PUBLISHED) {
      throw new EventNotPublishedException();
    }

    const missing: string[] = [];
    if (data.ticketPrice === null || data.ticketPrice === undefined) {
      missing.push('ticketPrice');
    }
    if (!data.salesDeadline) missing.push('salesDeadline');
    if (missing.length > 0) {
      throw new EventSalesMissingFieldsException(missing);
    }

    // RN-UC04-03: preco e Valor Monetario; 0 = ingresso gratuito
    if (!Event.isValidMonetaryAmount(data.ticketPrice!)) {
      throw new EventInvalidTicketPriceException();
    }

    // RN-UC04-04: prazo futuro e nao posterior a data do evento
    const deadline = data.salesDeadline!.getTime();
    if (
      deadline <= now.getTime() ||
      (this._date !== null && deadline > this._date.getTime())
    ) {
      throw new EventInvalidSalesDeadlineException();
    }

    this._ticketPrice = data.ticketPrice;
    this._salesDeadline = new Date(deadline);

    this.status = EventStatus.IN_ORGANIZATION;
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

    if (!this._date) missing.push('date');
    if (!this._location) missing.push('location');
    if (this._budget === null) missing.push('budget');
    if (this._responsibles.length === 0) missing.push('responsibles');
    if (this._activities.length === 0) missing.push('activities');

    return missing;
  }

  private static normalizeList(values: string[] | null | undefined): string[] {
    return (values ?? []).map((value) => value.trim()).filter(Boolean);
  }

  private static isValidMonetaryAmount(value: number): boolean {
    return (
      Number.isFinite(value) &&
      value >= 0 &&
      Math.abs(Math.round(value * 100) - value * 100) < 1e-6
    );
  }
}
