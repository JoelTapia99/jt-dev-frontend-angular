import { describe, expect, it } from 'vitest';
import {
  addYears,
  isSameDate,
  isSameOrAfterDate,
  isValidDate,
} from './date.validations';

describe('date validations', () => {
  describe('isValidDate', () => {
    it('accepts a valid Date', () => {
      expect(isValidDate(new Date(2026, 1, 10))).toBe(true);
    });

    it('rejects an invalid Date', () => {
      expect(isValidDate(new Date('invalid'))).toBe(false);
    });

    it('rejects non-Date values at runtime', () => {
      expect(isValidDate(null as unknown as Date)).toBe(false);
      expect(isValidDate('2026-02-10' as unknown as Date)).toBe(false);
    });
  });

  describe('isSameOrAfterDate', () => {
    it('accepts a date later than the reference', () => {
      expect(
        isSameOrAfterDate(
          new Date(2026, 1, 11, 23, 59),
          new Date(2026, 1, 10, 1, 0)
        )
      ).toBe(true);
    });

    it('accepts the same calendar day at different times', () => {
      expect(
        isSameOrAfterDate(
          new Date(2026, 1, 10, 23, 59),
          new Date(2026, 1, 10, 1, 0)
        )
      ).toBe(true);
    });

    it('rejects a date before the reference calendar day', () => {
      expect(
        isSameOrAfterDate(
          new Date(2026, 1, 9, 23, 59),
          new Date(2026, 1, 10, 1, 0)
        )
      ).toBe(false);
    });
  });

  describe('isSameDate', () => {
    it('accepts the same calendar day at different times', () => {
      expect(
        isSameDate(
          new Date(2026, 1, 10, 23, 59),
          new Date(2026, 1, 10, 1, 0)
        )
      ).toBe(true);
    });

    it('rejects different calendar days', () => {
      expect(
        isSameDate(
          new Date(2026, 1, 10),
          new Date(2026, 1, 11)
        )
      ).toBe(false);
    });

    it('rejects different months and years', () => {
      expect(isSameDate(new Date(2026, 1, 10), new Date(2027, 1, 10))).toBe(false);
      expect(isSameDate(new Date(2026, 1, 10), new Date(2026, 2, 10))).toBe(false);
    });
  });

  describe('addYears', () => {
    it('adds whole years to a date', () => {
      const result = addYears(new Date(2026, 1, 10, 18, 30, 45, 123), 1);

      expect(result).toEqual(new Date(2027, 1, 10, 18, 30, 45, 123));
    });

    it('supports zero years', () => {
      const date = new Date(2026, 1, 10, 18, 30);

      expect(addYears(date, 0)).toEqual(date);
    });

    it('supports negative years', () => {
      expect(addYears(new Date(2026, 1, 10), -1)).toEqual(
        new Date(2025, 1, 10)
      );
    });

    it('clamps February 29 to February 28 in a non-leap year', () => {
      expect(addYears(new Date(2024, 1, 29), 1)).toEqual(
        new Date(2025, 1, 28)
      );
    });

    it('preserves February 29 in a leap year', () => {
      expect(addYears(new Date(2024, 1, 29), 4)).toEqual(
        new Date(2028, 1, 29)
      );
    });

    it('does not mutate the original date', () => {
      const original = new Date(2024, 1, 29, 12, 15);
      const snapshot = original.getTime();

      addYears(original, 1);

      expect(original.getTime()).toBe(snapshot);
    });
  });
});
