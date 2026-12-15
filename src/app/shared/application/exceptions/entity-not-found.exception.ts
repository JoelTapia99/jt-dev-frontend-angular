import { ApplicationException } from '@shared/application/exceptions/application.exception';

export class ProductNotFoundException extends ApplicationException {
  public constructor(entityName: string, id: string) {
    super('ENTITY_NOT_FOUND', `No existe un ${entityName} con el ID ${id}.`);
  }
}
