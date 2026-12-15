import { FormControl, FormGroup } from '@angular/forms';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  parseDateInputValue,
  releaseDateTodayOrAfterValidator,
  revisionDateOneYearAfterReleaseValidator,
  trimmedLengthRangeValidator,
  trimmedRequiredValidator,
} from './product-form.validators';

describe('product form validators', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 15, 12));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('trimmedRequiredValidator', () => {
    it('accepts a non-empty trimmed string', () => {
      expect(trimmedRequiredValidator()(new FormControl(' value '))).toBeNull();
    });

    it('rejects an empty or whitespace-only string', () => {
      expect(trimmedRequiredValidator()(new FormControl(''))).toEqual({ required: true });
      expect(trimmedRequiredValidator()(new FormControl('   '))).toEqual({ required: true });
    });

    it('does not validate non-string values', () => {
      expect(trimmedRequiredValidator()(new FormControl(null))).toBeNull();
      expect(trimmedRequiredValidator()(new FormControl(42))).toBeNull();
    });
  });

  describe('trimmedLengthRangeValidator', () => {
    it('accepts values at the minimum and maximum trimmed lengths', () => {
      const validator = trimmedLengthRangeValidator(3, 5);

      expect(validator(new FormControl(' abc '))).toBeNull();
      expect(validator(new FormControl(' 12345 '))).toBeNull();
    });

    it('reports too-short values using the trimmed length', () => {
      expect(trimmedLengthRangeValidator(3, 5)(new FormControl(' ab '))).toEqual({
        minlength: {
          requiredLength: 3,
          actualLength: 2,
        },
      });
    });

    it('reports too-long values using the trimmed length', () => {
      expect(trimmedLengthRangeValidator(3, 5)(new FormControl(' 123456 '))).toEqual({
        maxlength: {
          requiredLength: 5,
          actualLength: 6,
        },
      });
    });

    it('does not validate empty or non-string values', () => {
      const validator = trimmedLengthRangeValidator(3, 5);

      expect(validator(new FormControl('   '))).toBeNull();
      expect(validator(new FormControl(null))).toBeNull();
      expect(validator(new FormControl(123))).toBeNull();
    });
  });

  describe('releaseDateTodayOrAfterValidator', () => {
    it('accepts today and future dates', () => {
      const validator = releaseDateTodayOrAfterValidator();

      expect(validator(new FormControl('2026-01-15'))).toBeNull();
      expect(validator(new FormControl('2026-01-16'))).toBeNull();
      expect(validator(new FormControl(new Date(2026, 0, 15)))).toBeNull();
    });

    it('rejects a past date', () => {
      expect(
        releaseDateTodayOrAfterValidator()(new FormControl('2026-01-14'))
      ).toEqual({ releaseDateTodayOrAfter: true });
    });

    it('does not validate empty or invalid date values', () => {
      const validator = releaseDateTodayOrAfterValidator();

      expect(validator(new FormControl(''))).toBeNull();
      expect(validator(new FormControl('2026-02-30'))).toBeNull();
      expect(validator(new FormControl(new Date('invalid')))).toBeNull();
    });
  });

  describe('revisionDateOneYearAfterReleaseValidator', () => {
    it('accepts a revision exactly one year after the release', () => {
      const form = new FormGroup({
        dateRelease: new FormControl('2026-02-10'),
        dateRevision: new FormControl(''),
      });
      const validator = revisionDateOneYearAfterReleaseValidator(
        'dateRelease',
        1
      );

      form.controls.dateRevision.setValue('2027-02-10');
      form.controls.dateRevision.addValidators(validator);

      expect(validator(form.controls.dateRevision)).toBeNull();
    });

    it('rejects a revision that is not exactly one year after the release', () => {
      const form = new FormGroup({
        dateRelease: new FormControl('2026-02-10'),
        dateRevision: new FormControl('2027-02-11'),
      });
      const validator = revisionDateOneYearAfterReleaseValidator(
        'dateRelease',
        1
      );

      expect(validator(form.controls.dateRevision)).toEqual({
        revisionDateOneYearAfterRelease: true,
      });
    });

    it('does not validate when the revision or release has no value', () => {
      const validator = revisionDateOneYearAfterReleaseValidator(
        'dateRelease',
        1
      );
      const formWithoutRevision = new FormGroup({
        dateRelease: new FormControl('2026-02-10'),
        dateRevision: new FormControl(''),
      });
      const formWithoutRelease = new FormGroup({
        dateRelease: new FormControl(''),
        dateRevision: new FormControl('2027-02-10'),
      });

      expect(validator(formWithoutRevision.controls.dateRevision)).toBeNull();
      expect(validator(formWithoutRelease.controls.dateRevision)).toBeNull();
    });

    it('does not validate a control outside a parent form', () => {
      const control = new FormControl('2027-02-10');

      expect(
        revisionDateOneYearAfterReleaseValidator('dateRelease', 1)(control)
      ).toBeNull();
    });

    it('does not validate when the release control does not exist', () => {
      const form = new FormGroup({
        dateRevision: new FormControl('2027-02-10'),
      });

      expect(
        revisionDateOneYearAfterReleaseValidator(
          'dateRelease',
          1
        )(form.controls.dateRevision)
      ).toBeNull();
    });
  });

  describe('parseDateInputValue', () => {
    it('parses exact YYYY-MM-DD string values', () => {
      expect(parseDateInputValue('2026-02-10')).toEqual(
        new Date(2026, 1, 10)
      );
    });

    it('normalizes valid Date values without time information', () => {
      expect(parseDateInputValue(new Date(2026, 1, 10, 18, 30))).toEqual(
        new Date(2026, 1, 10)
      );
    });

    it.each([
      '',
      null,
      undefined,
      20260210,
      '2026',
      '2026-02',
      '2026-02-30',
      '2025-02-29',
      '2026-13-10',
      new Date('invalid'),
    ])('returns null for invalid date input %j', value => {
      expect(parseDateInputValue(value)).toBeNull();
    });
  });
});
