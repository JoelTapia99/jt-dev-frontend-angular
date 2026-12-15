import { describe, expect, it } from 'vitest';
import { trimObjectValues } from './object.util';

describe('trimObjectValues', () => {
  it('trims all string values in an object', () => {
    const result = trimObjectValues({
      id: '  pro  ',
      name: '\tProduct name\n',
    });

    expect(result).toEqual({
      id: 'pro',
      name: 'Product name',
    });
  });

  it('preserves non-string values', () => {
    const result = trimObjectValues({
      count: 3,
      enabled: true,
      date: new Date(2026, 1, 10),
      nullable: null,
    });

    expect(result.count).toBe(3);
    expect(result.enabled).toBe(true);
    expect(result.date).toEqual(new Date(2026, 1, 10));
    expect(result.nullable).toBeNull();
  });

  it('does not mutate the original object', () => {
    const original = { name: '  Product  ', count: 1 };

    const result = trimObjectValues(original);

    expect(result).not.toBe(original);
    expect(result).toEqual({ name: 'Product', count: 1 });
    expect(original).toEqual({ name: '  Product  ', count: 1 });
  });

  it('does not trim nested object values', () => {
    const result = trimObjectValues({
      nested: { name: '  Product  ' },
    });

    expect(result.nested).toEqual({ name: '  Product  ' });
  });

  it('does not trim array values or mutate a runtime array', () => {
    const array = ['  Product  ', ' name '] as unknown as Record<string, unknown>;

    const result = trimObjectValues(array);

    expect(result).toBe(array);
    expect(result).toEqual(['  Product  ', ' name ']);
  });

  it('returns null unchanged at runtime', () => {
    const result = trimObjectValues(null as unknown as Record<string, unknown>);

    expect(result).toBeNull();
  });

  it('returns a primitive unchanged at runtime', () => {
    expect(trimObjectValues('value' as unknown as Record<string, unknown>)).toBe(
      'value'
    );
  });

  it('only processes own properties', () => {
    const prototype = { inherited: '  inherited  ' };
    const object = Object.create(prototype) as Record<string, unknown>;

    object['own'] = '  own  ';

    const result = trimObjectValues(object);

    expect(result).toEqual({ own: 'own' });
    expect(Object.prototype.hasOwnProperty.call(result, 'inherited')).toBe(false);
  });

  it('returns an empty object unchanged', () => {
    expect(trimObjectValues({})).toEqual({});
  });
});
