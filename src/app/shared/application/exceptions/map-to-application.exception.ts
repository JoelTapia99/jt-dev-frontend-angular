import { HttpErrorResponse } from '@angular/common/http';
import { ApplicationException } from '@shared/application/exceptions/application.exception';
import { UnexpectedApplicationException } from '@shared/application/exceptions/unexpected-application.exception';

export function mapToApplicationException(error: unknown): ApplicationException {
  if (error instanceof ApplicationException) {
    return error;
  }

  if (error instanceof HttpErrorResponse) {
    const responseMessage = error.error?.message;
    const message = typeof responseMessage === 'string' ? responseMessage : error.message;

    return new UnexpectedApplicationException(message, error);
  }

  if (error instanceof Error) {
    return new UnexpectedApplicationException(error.message, error);
  }

  return new UnexpectedApplicationException(undefined, error);
}
