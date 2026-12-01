import { EventStatus } from '../../../common/enum/event-status.enum.js';
import { TicketStatus } from '../../../common/enum/ticket-status.enum.js';
import { EventTicketRegistrationNotAllowedException } from '../../../common/exceptions/event-ticket-registration-not-allowed.exception.js';
import { EventTicketSalesClosedException } from '../../../common/exceptions/event-ticket-sales-closed.exception.js';
import { TicketParticipantMissingFieldsException } from '../../../common/exceptions/ticket-participant-missing-fields.exception.js';
import { Event } from './event.entity.js';
import { Ticket } from './ticket.entity.js';

describe('Ticket registration (UC05)', () => {
  const deadline = new Date('2026-06-01T18:00:00.000Z');
  const makeEvent = (status: EventStatus = EventStatus.IN_ORGANIZATION) =>
    new Event(
      '00000000-0000-4000-8000-000000000005',
      'Arena XVIII',
      status,
      new Date('2026-06-01T20:00:00.000Z'),
      'Ginásio UTFPR',
      5000,
      ['Diretoria'],
      ['Futsal'],
      new Date('2026-01-01T00:00:00.000Z'),
      new Date('2026-01-01T00:00:00.000Z'),
      null,
      25,
      deadline,
    );

  it('CA-UC05-01: allows registration through the inclusive sales deadline', () => {
    expect(() =>
      makeEvent().assertTicketRegistrationAllowed(deadline),
    ).not.toThrow();
  });

  it('CA-UC05-03: rejects events outside in_organization', () => {
    expect(() =>
      makeEvent(EventStatus.PLANNED).assertTicketRegistrationAllowed(
        deadline,
      ),
    ).toThrow(EventTicketRegistrationNotAllowedException);
  });

  it('CA-UC05-04: rejects registration after the sales deadline', () => {
    expect(() =>
      makeEvent().assertTicketRegistrationAllowed(
        new Date(deadline.getTime() + 1),
      ),
    ).toThrow(EventTicketSalesClosedException);
  });

  it('CA-UC05-01: creates a pending ticket with normalized buyer fields', () => {
    const ticket = Ticket.create(
      '00000000-0000-4000-8000-000000000005',
      '  Ana Pessoa  ',
      ' ana@example.com ',
    );

    expect(ticket.name).toBe('Ana Pessoa');
    expect(ticket.email).toBe('ana@example.com');
    expect(ticket.getStatus()).toBe(TicketStatus.PENDING);
    expect(ticket.paymentAmount).toBeNull();
  });

  it.each([
    [null, 'ana@example.com', ['name']],
    ['Ana', null, ['email']],
    ['  ', ' ', ['name', 'email']],
  ])('CA-UC05-05: rejects missing buyer fields', (name, email, missingFields) => {
    expect(() =>
      Ticket.create(
        '00000000-0000-4000-8000-000000000005',
        name,
        email,
      ),
    ).toThrow(
      new TicketParticipantMissingFieldsException(missingFields),
    );
  });
});
