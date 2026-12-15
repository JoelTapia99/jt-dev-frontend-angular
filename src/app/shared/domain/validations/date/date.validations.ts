export function isValidDate(date: Date): boolean {
  return date instanceof Date && !isNaN(date.getTime());
}

export function isSameOrAfterDate(date: Date, reference: Date): boolean {
  return startOfDay(date).getTime() >= startOfDay(reference).getTime();
}

export function isSameDate(date: Date, reference: Date): boolean {
  return startOfDay(date).getTime() === startOfDay(reference).getTime();
}

export function addYears(date: Date, years: number): Date {
  const year = date.getFullYear() + years;
  const month = date.getMonth();
  const day = date.getDate();

  const lastDay = new Date(year, month + 1, 0).getDate();

  return new Date(
    year,
    month,
    Math.min(day, lastDay),
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds()
  );
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
