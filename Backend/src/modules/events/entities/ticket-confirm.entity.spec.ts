import { TicketStatus } from '../../../common/enum/ticket-status.enum.js';
import { TicketAlreadyConfirmedException } from '../../../common/exceptions/ticket-already-confirmed.exception.js';
import { TicketParticipantMissingFieldsException } from '../../../common/exceptions/ticket-participant-missing-fields.exception.js';
import { Ticket } from './ticket.entity.js';

describe('Ticket confirmation (UC06)', () => {
  const makeTicket = () =>
    new Ticket(
      '00000000-0000-4000-8000-000000000061',
      '00000000-0000-4000-8000-000000000005',
      'Ana Pessoa',
      'ana@example.com',
      TicketStatus.PENDING,
      null,
      new Date('2026-12-01T12:00:00.000Z'),
      new Date('2026-12-01T12:00:00.000Z'),
    );

  it('CA-UC06-01: confirms and records the event ticket price', () => {
    const ticket = makeTicket();
    ticket.confirm(25);
    expect(ticket.getStatus()).toBe(TicketStatus.CONFIRMED);
    expect(ticket.paymentAmount).toBe(25);
  });

  it('CA-UC06-02: confirms a free ticket with paymentAmount zero', () => {
    const ticket = makeTicket();
    ticket.confirm(0);
    expect(ticket.getStatus()).toBe(TicketStatus.CONFIRMED);
    expect(ticket.paymentAmount).toBe(0);
  });

  it('CA-UC06-04: rejects reconfirmation', () => {
    const ticket = makeTicket();
    ticket.confirm(25);
    expect(() => ticket.confirm(25)).toThrow(TicketAlreadyConfirmedException);
  });

  it('CA-UC06-05: rejects incomplete participant data', () => {
    const ticket = new Ticket(
      '00000000-0000-4000-8000-000000000062',
      '00000000-0000-4000-8000-000000000005',
      '',
      'ana@example.com',
      TicketStatus.PENDING,
      null,
      new Date(),
      new Date(),
    );
    expect(() => ticket.confirm(25)).toThrow(TicketParticipantMissingFieldsException);
  });
});
