import {
  addYears,
  isSameDate,
  isSameOrAfterDate,
  isValidDate,
} from '@shared/domain/validations/date/date.validations';
import { ProductValidationError } from '@products/domain/errors/product-validation.error';

export const PRODUCT_VALIDATION_RULES = {
  id: { minLength: 3, maxLength: 10 },
  name: { minLength: 5, maxLength: 100 },
  description: { minLength: 10, maxLength: 200 },
  revisionYearsAfterRelease: 1,
} as const;

export interface IProduct {
  id: string;
  name: string;
  description: string;
  logo: string;
  dateRelease: Date | null;
  dateRevision: Date | null;
}

export class Product implements IProduct {
  public constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly description: string,
    public readonly logo: string,
    public readonly dateRelease: Date,
    public readonly dateRevision: Date
  ) {
    Product.validate(this);
  }

  public static validate(product: Product): Product {
    const { id, name, description, logo, dateRelease, dateRevision } = product;

    if (
      id.trim().length < PRODUCT_VALIDATION_RULES.id.minLength ||
      id.trim().length > PRODUCT_VALIDATION_RULES.id.maxLength
    ) {
      throw new ProductValidationError('El ID debe tener entre 3 y 10 caracteres');
    }

    if (
      name.trim().length < PRODUCT_VALIDATION_RULES.name.minLength ||
      name.trim().length > PRODUCT_VALIDATION_RULES.name.maxLength
    ) {
      throw new ProductValidationError('El nombre debe tener entre 5 y 100 caracteres');
    }

    if (
      description.trim().length < PRODUCT_VALIDATION_RULES.description.minLength ||
      description.trim().length > PRODUCT_VALIDATION_RULES.description.maxLength
    ) {
      throw new ProductValidationError('La descripción debe tener entre 10 y 200 caracteres');
    }

    if (!logo.trim()) {
      throw new ProductValidationError('El logo es requerido');
    }

    if (!isValidDate(dateRelease) || !isSameOrAfterDate(dateRelease, new Date())) {
      throw new ProductValidationError('La fecha de liberación debe ser igual o posterior a hoy');
    }

    if (
      !isValidDate(dateRevision) ||
      !isSameDate(
        dateRevision,
        addYears(dateRelease, PRODUCT_VALIDATION_RULES.revisionYearsAfterRelease)
      )
    ) {
      throw new ProductValidationError(
        'La fecha de revisión debe ser exactamente un año posterior a la fecha de liberación'
      );
    }

    return product;
  }
}
