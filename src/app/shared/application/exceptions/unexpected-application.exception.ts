import { ApplicationException } from '@shared/application/exceptions/application.exception';

export class UnexpectedApplicationException extends ApplicationException {
  public constructor(message = 'Ha ocurrido un error inesperado.', cause?: unknown) {
    super('UNEXPECTED_ERROR', message, cause);
  }
}
