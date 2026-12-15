import { ApplicationException } from '@shared/application/exceptions/application.exception';

export class EntityDeletionException extends ApplicationException {
  public constructor(cause?: unknown) {
    super('ENTITY_DELETION_FAILED', 'No se pudo eliminar la entidad.', cause);
  }
}
