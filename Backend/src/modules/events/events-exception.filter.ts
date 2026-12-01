import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import { EventAlreadyPublishedException } from '../../common/exceptions/event-already-published.exception.js';
import { EventNotFoundException } from '../../common/exceptions/event-not-found.exception.js';
import { EventNameChangeNotAllowedException } from '../../common/exceptions/event-name-change-not-allowed.exception.js';
import { EventNameRequiredException } from '../../common/exceptions/event-name-required.exception.js';
import { EventInvalidBudgetException } from '../../common/exceptions/event-invalid-budget.exception.js';
import { EventPlanningMissingFieldsException } from '../../common/exceptions/event-planning-missing-fields.exception.js';
import { EventPlanningNotAllowedException } from '../../common/exceptions/event-planning-not-allowed.exception.js';
import { EventRescheduleRequiresNewDateException } from '../../common/exceptions/event-reschedule-requires-new-date.exception.js';
import { EventInvalidSalesDeadlineException } from '../../common/exceptions/event-invalid-sales-deadline.exception.js';
import { EventInvalidTicketPriceException } from '../../common/exceptions/event-invalid-ticket-price.exception.js';
import { EventSalesMissingFieldsException } from '../../common/exceptions/event-sales-missing-fields.exception.js';
import { EventInvalidCancellationReasonException } from '../../common/exceptions/event-invalid-cancellation-reason.exception.js';
import { EventNotCancellableException } from '../../common/exceptions/event-not-cancellable.exception.js';
import { EventInvalidRescheduleReasonException } from '../../common/exceptions/event-invalid-reschedule-reason.exception.js';
import { EventNotInOrganizationException } from '../../common/exceptions/event-not-in-organization.exception.js';
import { EventNotPublishedException } from '../../common/exceptions/event-not-published.exception.js';
import { EventNotPlannedException } from '../../common/exceptions/event-not-planned.exception.js';
import { EventPlanningIncompleteException } from '../../common/exceptions/event-planning-incomplete.exception.js';
import { EventDateNotReachedException } from '../../common/exceptions/event-date-not-reached.exception.js';
import { EventNotReadyToBeHeldException } from '../../common/exceptions/event-not-ready-to-be-held.exception.js';
import { EventTicketRegistrationNotAllowedException } from '../../common/exceptions/event-ticket-registration-not-allowed.exception.js';
import { EventTicketSalesClosedException } from '../../common/exceptions/event-ticket-sales-closed.exception.js';
import { TicketParticipantMissingFieldsException } from '../../common/exceptions/ticket-participant-missing-fields.exception.js';
import { TicketNotFoundException } from '../../common/exceptions/ticket-not-found.exception.js';
import { TicketAlreadyConfirmedException } from '../../common/exceptions/ticket-already-confirmed.exception.js';
import { EventTasksNotAllowedException } from '../../common/exceptions/event-tasks-not-allowed.exception.js';
import { TaskDescriptionRequiredException } from '../../common/exceptions/task-description-required.exception.js';
import { TaskNotFoundException } from '../../common/exceptions/task-not-found.exception.js';
import { TaskAlreadyDoneException } from '../../common/exceptions/task-already-done.exception.js';
import { EventFinancialClosingNotAllowedException } from '../../common/exceptions/event-financial-closing-not-allowed.exception.js';
import { EventHasPendingTicketsException } from '../../common/exceptions/event-has-pending-tickets.exception.js';
import { EventFinancialClosingMissingFieldsException } from '../../common/exceptions/event-financial-closing-missing-fields.exception.js';
import { EventInvalidFinancialAmountException } from '../../common/exceptions/event-invalid-financial-amount.exception.js';
import { EventFinancialDataIncompleteException } from '../../common/exceptions/event-financial-data-incomplete.exception.js';

@Catch(
  EventNotFoundException,
  EventAlreadyPublishedException,
  EventNotPlannedException,
  EventPlanningIncompleteException,
  EventNameRequiredException,
  EventNameChangeNotAllowedException,
  EventPlanningNotAllowedException,
  EventNotPublishedException,
  EventNotInOrganizationException,
  EventInvalidRescheduleReasonException,
  EventNotCancellableException,
  EventInvalidCancellationReasonException,
  EventPlanningMissingFieldsException,
  EventSalesMissingFieldsException,
  EventInvalidBudgetException,
  EventInvalidTicketPriceException,
  EventInvalidSalesDeadlineException,
  EventRescheduleRequiresNewDateException,
  EventDateNotReachedException,
  EventNotReadyToBeHeldException,
  EventTicketRegistrationNotAllowedException,
  EventTicketSalesClosedException,
  TicketParticipantMissingFieldsException,
  TicketNotFoundException,
  TicketAlreadyConfirmedException,
  EventTasksNotAllowedException,
  TaskDescriptionRequiredException,
  TaskNotFoundException,
  TaskAlreadyDoneException,
  EventFinancialClosingNotAllowedException,
  EventHasPendingTicketsException,
  EventFinancialClosingMissingFieldsException,
  EventInvalidFinancialAmountException,
  EventFinancialDataIncompleteException,
)
export class EventsExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (
      exception instanceof EventNotFoundException ||
      exception instanceof TicketNotFoundException
      || exception instanceof TaskNotFoundException
    ) {
      response.status(HttpStatus.NOT_FOUND).json({
        statusCode: HttpStatus.NOT_FOUND,
        message: exception.message,
      });
      return;
    }

    if (
      exception instanceof EventAlreadyPublishedException ||
      exception instanceof EventNotPlannedException ||
      exception instanceof EventNameChangeNotAllowedException ||
      exception instanceof EventPlanningNotAllowedException ||
      exception instanceof EventNotPublishedException ||
      exception instanceof EventNotInOrganizationException ||
      exception instanceof EventNotCancellableException
      || exception instanceof EventDateNotReachedException
      || exception instanceof EventNotReadyToBeHeldException
      || exception instanceof EventTicketRegistrationNotAllowedException
      || exception instanceof EventTicketSalesClosedException
      || exception instanceof TicketAlreadyConfirmedException
      || exception instanceof EventTasksNotAllowedException
      || exception instanceof TaskAlreadyDoneException
      || exception instanceof EventFinancialClosingNotAllowedException
      || exception instanceof EventHasPendingTicketsException
      || exception instanceof EventFinancialDataIncompleteException
    ) {
      response.status(HttpStatus.CONFLICT).json({
        statusCode: HttpStatus.CONFLICT,
        message: exception.message,
        ...(exception instanceof EventHasPendingTicketsException
          ? { pendingCount: exception.pendingCount }
          : {}),
      });
      return;
    }

    if (
      exception instanceof EventPlanningMissingFieldsException ||
      exception instanceof EventSalesMissingFieldsException
    ) {
      response.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
        statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        message: exception.message,
        missingFields: exception.missingFields,
      });
      return;
    }

    if (
      exception instanceof EventNameRequiredException ||
      exception instanceof EventInvalidBudgetException ||
      exception instanceof EventInvalidRescheduleReasonException ||
      exception instanceof EventInvalidCancellationReasonException ||
      exception instanceof EventInvalidTicketPriceException ||
      exception instanceof EventInvalidSalesDeadlineException ||
      exception instanceof EventRescheduleRequiresNewDateException ||
      exception instanceof TicketParticipantMissingFieldsException
      || exception instanceof TaskDescriptionRequiredException
      || exception instanceof EventInvalidFinancialAmountException
      || exception instanceof EventFinancialClosingMissingFieldsException
    ) {
      response.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
        statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        message: exception.message,
        ...(exception instanceof TicketParticipantMissingFieldsException
          ? { missingFields: exception.missingFields }
          : {}),
        ...(exception instanceof EventFinancialClosingMissingFieldsException
          ? { missingFields: exception.missingFields }
          : {}),
      });
      return;
    }

    if (exception instanceof EventPlanningIncompleteException) {
      response.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
        statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        message: exception.message,
        missingFields: exception.missingFields,
      });
    }
  }
}
