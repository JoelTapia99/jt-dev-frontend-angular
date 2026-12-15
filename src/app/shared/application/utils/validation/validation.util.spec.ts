import { describe, expect, it } from 'vitest';
import { isNotNullish, isNullish } from './validation.util';

describe('validation utilities', () => {
  describe('isNullish', () => {
    it('returns true for null', () => {
      expect(isNullish(null)).toBe(true);
    });

    it('returns true for undefined', () => {
      expect(isNullish(undefined)).toBe(true);
    });

    it.each([
      false,
      true,
      0,
      '',
      'value',
      Number.NaN,
      {},
      [],
    ])('returns false for non-nullish value %j', value => {
      expect(isNullish(value)).toBe(false);
    });
  });

  describe('isNotNullish', () => {
    it('returns false for null', () => {
      expect(isNotNullish(null)).toBe(false);
    });

    it('returns false for undefined', () => {
      expect(isNotNullish(undefined)).toBe(false);
    });

    it.each([
      false,
      true,
      0,
      '',
      'value',
      Number.NaN,
      {},
      [],
    ])('returns true for non-nullish value %j', value => {
      expect(isNotNullish(value)).toBe(true);
    });

    it('is the inverse of isNullish', () => {
      expect(isNotNullish(null)).toBe(!isNullish(null));
      expect(isNotNullish(undefined)).toBe(!isNullish(undefined));
      expect(isNotNullish('value')).toBe(!isNullish('value'));
    });
  });
});
