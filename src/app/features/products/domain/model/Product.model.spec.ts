import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { addYears } from '@shared/domain/validations/date/date.validations';
import { ProductValidationError } from '@products/domain/errors/product-validation.error';
import { Product, PRODUCT_VALIDATION_RULES } from './Product.model';

describe('Product', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 15, 12));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('creates a product and exposes its properties when all values are valid', () => {
    const dateRelease = new Date(2026, 1, 10);
    const dateRevision = addYears(dateRelease, 1);

    const product = new Product(
      'pro',
      'Valid product',
      'Valid description',
      'https://example.com/logo.png',
      dateRelease,
      dateRevision
    );

    expect(product.id).toBe('pro');
    expect(product.name).toBe('Valid product');
    expect(product.description).toBe('Valid description');
    expect(product.logo).toBe('https://example.com/logo.png');
    expect(product.dateRelease).toBe(dateRelease);
    expect(product.dateRevision).toBe(dateRevision);
  });

  it.each([
    ['3-character id', 'abc', 'Valid product', 'Valid description'],
    ['10-character id', 'abcdefghij', 'Valid product', 'Valid description'],
    ['5-character name', 'abc', 'Valid', 'Valid description'],
    ['100-character name', 'abc', 'a'.repeat(100), 'Valid description'],
    ['10-character description', 'abc', 'Valid product', 'a'.repeat(10)],
    ['200-character description', 'abc', 'Valid product', 'a'.repeat(200)],
  ])('accepts the boundary values for %s', (_scenario, id, name, description) => {
    const dateRelease = new Date(2026, 1, 10);
    const dateRevision = addYears(dateRelease, 1);

    expect(
      () =>
        new Product(
          id,
          name,
          description,
          'https://example.com/logo.png',
          dateRelease,
          dateRevision
        )
    ).not.toThrow();
  });

  it('returns the product when validate is called with a valid instance', () => {
    const dateRelease = new Date(2026, 1, 10);
    const dateRevision = addYears(dateRelease, 1);
    const product = new Product(
      'pro',
      'Valid product',
      'Valid description',
      'https://example.com/logo.png',
      dateRelease,
      dateRevision
    );

    expect(Product.validate(product)).toBe(product);
  });

  it.each([
    ['ab', 'El ID debe tener entre 3 y 10 caracteres'],
    ['abcdefghijk', 'El ID debe tener entre 3 y 10 caracteres'],
  ])('rejects an id outside the allowed length: %s', (id, message) => {
    const dateRelease = new Date(2026, 1, 10);

    expect(
      () =>
        new Product(
          id,
          'Valid product',
          'Valid description',
          'https://example.com/logo.png',
          dateRelease,
          addYears(dateRelease, 1)
        )
    ).toThrowError(new ProductValidationError(message));
  });

  it('rejects an id containing only surrounding whitespace', () => {
    const dateRelease = new Date(2026, 1, 10);

    expect(
      () =>
        new Product(
          '   ',
          'Valid product',
          'Valid description',
          'https://example.com/logo.png',
          dateRelease,
          addYears(dateRelease, 1)
        )
    ).toThrowError(new ProductValidationError('El ID debe tener entre 3 y 10 caracteres'));
  });

  it.each([
    ['abcd', 'El nombre debe tener entre 5 y 100 caracteres'],
    ['a'.repeat(101), 'El nombre debe tener entre 5 y 100 caracteres'],
  ])('rejects a name outside the allowed length', (name, message) => {
    const dateRelease = new Date(2026, 1, 10);

    expect(
      () =>
        new Product(
          'pro',
          name,
          'Valid description',
          'https://example.com/logo.png',
          dateRelease,
          addYears(dateRelease, 1)
        )
    ).toThrowError(new ProductValidationError(message));
  });

  it.each([
    ['a'.repeat(9), 'La descripción debe tener entre 10 y 200 caracteres'],
    ['a'.repeat(201), 'La descripción debe tener entre 10 y 200 caracteres'],
  ])('rejects a description outside the allowed length', (description, message) => {
    const dateRelease = new Date(2026, 1, 10);

    expect(
      () =>
        new Product(
          'pro',
          'Valid product',
          description,
          'https://example.com/logo.png',
          dateRelease,
          addYears(dateRelease, 1)
        )
    ).toThrowError(new ProductValidationError(message));
  });

  it('rejects a blank logo', () => {
    const dateRelease = new Date(2026, 1, 10);

    expect(
      () =>
        new Product(
          'pro',
          'Valid product',
          'Valid description',
          '   ',
          dateRelease,
          addYears(dateRelease, 1)
        )
    ).toThrowError(new ProductValidationError('El logo es requerido'));
  });

  it.each([
    ['invalid release date', new Date('invalid'), new Date(2027, 1, 10)],
    ['past release date', new Date(2026, 0, 14), new Date(2027, 0, 14)],
  ])('rejects %s', (_scenario, dateRelease, dateRevision) => {
    expect(
      () =>
        new Product(
          'pro',
          'Valid product',
          'Valid description',
          'https://example.com/logo.png',
          dateRelease,
          dateRevision
        )
    ).toThrowError(
      new ProductValidationError('La fecha de liberación debe ser igual o posterior a hoy')
    );
  });

  it('accepts a release date that is today', () => {
    const dateRelease = new Date(2026, 0, 15);

    expect(
      () =>
        new Product(
          'pro',
          'Valid product',
          'Valid description',
          'https://example.com/logo.png',
          dateRelease,
          addYears(dateRelease, PRODUCT_VALIDATION_RULES.revisionYearsAfterRelease)
        )
    ).not.toThrow();
  });

  it.each([
    ['invalid revision date', new Date('invalid')],
    ['revision less than one year after release', new Date(2027, 1, 9)],
    ['revision more than one year after release', new Date(2027, 1, 11)],
  ])('rejects %s', (_scenario, dateRevision) => {
    const dateRelease = new Date(2026, 1, 10);

    expect(
      () =>
        new Product(
          'pro',
          'Valid product',
          'Valid description',
          'https://example.com/logo.png',
          dateRelease,
          dateRevision
        )
    ).toThrowError(
      new ProductValidationError(
        'La fecha de revisión debe ser exactamente un año posterior a la fecha de liberación'
      )
    );
  });
});
