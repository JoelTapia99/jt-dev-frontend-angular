import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import {
  addYears,
  isSameDate,
  isSameOrAfterDate,
  isValidDate,
} from '@shared/domain/validations/date/date.validations';

export function trimmedRequiredValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (typeof value !== 'string') return null;

    return value.trim().length ? null : { required: true };
  };
}

export function trimmedLengthRangeValidator(minLength: number, maxLength: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (typeof value !== 'string') return null;

    const trimmedLength = value.trim().length;

    if (!trimmedLength) return null;

    if (trimmedLength < minLength) {
      return {
        minlength: {
          requiredLength: minLength,
          actualLength: trimmedLength,
        },
      };
    }

    if (trimmedLength > maxLength) {
      return {
        maxlength: {
          requiredLength: maxLength,
          actualLength: trimmedLength,
        },
      };
    }

    return null;
  };
}

export function releaseDateTodayOrAfterValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const dateRelease = parseDateInputValue(control.value);

    if (!dateRelease) return null;

    return isSameOrAfterDate(dateRelease, new Date()) ? null : { releaseDateTodayOrAfter: true };
  };
}

export function revisionDateOneYearAfterReleaseValidator(
  releaseControlName: string,
  revisionYearsAfterRelease: number
): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const dateRevision = parseDateInputValue(control.value);

    if (!dateRevision || !control.parent) return null;

    const releaseControl = control.parent.get(releaseControlName);
    const dateRelease = parseDateInputValue(releaseControl?.value);

    if (!dateRelease) return null;

    const expectedRevision = addYears(dateRelease, revisionYearsAfterRelease);

    return isSameDate(dateRevision, expectedRevision)
      ? null
      : { revisionDateOneYearAfterRelease: true };
  };
}

export function parseDateInputValue(value: unknown): Date | null {
  if (value instanceof Date) {
    return isValidDate(value) ? new Date(value.getFullYear(), value.getMonth(), value.getDate()) : null;
  }

  if (typeof value !== 'string' || !value) return null;

  const [year, month, day] = value.split('-').map(Number);

  if (!year || !month || !day) return null;

  const parsedDate = new Date(year, month - 1, day);

  if (!isValidDate(parsedDate)) return null;

  const isExactDate =
    parsedDate.getFullYear() === year &&
    parsedDate.getMonth() === month - 1 &&
    parsedDate.getDate() === day;

  return isExactDate ? parsedDate : null;
}
