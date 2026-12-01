import { randomUUID } from 'node:crypto';
import { TicketStatus } from '../../../common/enum/ticket-status.enum.js';
import { TicketParticipantMissingFieldsException } from '../../../common/exceptions/ticket-participant-missing-fields.exception.js';
import { TicketAlreadyConfirmedException } from '../../../common/exceptions/ticket-already-confirmed.exception.js';

export class Ticket {
  private status: TicketStatus;
  private _paymentAmount: number | null;
  private updatedAt: Date;

  static create(
    eventId: string,
    name: string | null,
    email: string | null,
  ): Ticket {
    const normalizedName = name?.trim() ?? '';
    const normalizedEmail = email?.trim() ?? '';
    const missingFields: string[] = [];

    if (!normalizedName) missingFields.push('name');
    if (!normalizedEmail) missingFields.push('email');
    if (missingFields.length > 0) {
      throw new TicketParticipantMissingFieldsException(missingFields);
    }

    const now = new Date();
    return new Ticket(
      randomUUID(),
      eventId,
      normalizedName,
      normalizedEmail,
      TicketStatus.PENDING,
      null,
      now,
      now,
    );
  }

  constructor(
    public readonly ticketId: string,
    public readonly eventId: string,
    public readonly name: string,
    public readonly email: string,
    status: TicketStatus,
    paymentAmount: number | null,
    public readonly createdAt: Date,
    updatedAt: Date,
  ) {
    this.status = status;
    this._paymentAmount = paymentAmount;
    this.updatedAt = updatedAt;
  }

  getStatus(): TicketStatus {
    return this.status;
  }

  get paymentAmount(): number | null {
    return this._paymentAmount;
  }

  getUpdatedAt(): Date {
    return this.updatedAt;
  }

  public confirm(paymentAmount: number): void {
    if (this.status === TicketStatus.CONFIRMED) {
      throw new TicketAlreadyConfirmedException();
    }

    const missingFields: string[] = [];
    if (!this.name?.trim()) missingFields.push('name');
    if (!this.email?.trim()) missingFields.push('email');
    if (missingFields.length > 0) {
      throw new TicketParticipantMissingFieldsException(missingFields);
    }

    this.status = TicketStatus.CONFIRMED;
    this._paymentAmount = paymentAmount;
    this.updatedAt = new Date();
  }
}
