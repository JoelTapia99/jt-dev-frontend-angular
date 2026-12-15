import { ApplicationException } from '@shared/application/exceptions/application.exception';

export class EntityAlreadyExistsException extends ApplicationException {
  public constructor(entityName: string, id: string) {
    super('ENTITY_ALREADY_EXISTS', `Ya existe un ${entityName} con el ID ${id}.`);
  }
}
