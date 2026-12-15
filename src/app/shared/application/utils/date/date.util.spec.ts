import { describe, expect, it } from 'vitest';
import { formatDateOnly, parseDateOnly } from './date.util';

describe('date util', () => {
  describe('parseDateOnly', () => {
    it('parses a YYYY-MM-DD date at local midnight', () => {
      const result = parseDateOnly('2026-02-10');

      expect(result).toEqual(new Date(2026, 1, 10));
      expect(result?.getHours()).toBe(0);
      expect(result?.getMinutes()).toBe(0);
      expect(result?.getSeconds()).toBe(0);
    });

    it('parses only the date portion from an ISO datetime', () => {
      const result = parseDateOnly('2026-02-10T18:30:45.000Z');

      expect(result).toEqual(new Date(2026, 1, 10));
    });

    it('returns null for null or an empty string', () => {
      expect(parseDateOnly(null)).toBeNull();
      expect(parseDateOnly('')).toBeNull();
    });

    it('preserves invalid input as an invalid Date', () => {
      expect(parseDateOnly('invalid')).toBeInstanceOf(Date);
      expect(Number.isNaN(parseDateOnly('invalid')?.getTime())).toBe(true);
    });
  });

  describe('formatDateOnly', () => {
    it('formats a date as YYYY-MM-DD', () => {
      expect(formatDateOnly(new Date(2026, 1, 10, 18, 30))).toBe(
        '2026-02-10'
      );
    });

    it('pads month and day values', () => {
      expect(formatDateOnly(new Date(2026, 0, 5))).toBe('2026-01-05');
    });

    it('returns null for null', () => {
      expect(formatDateOnly(null)).toBeNull();
    });

    it('does not mutate the source date', () => {
      const date = new Date(2026, 1, 10, 18, 30);
      const snapshot = date.getTime();

      formatDateOnly(date);

      expect(date.getTime()).toBe(snapshot);
    });
  });
});
