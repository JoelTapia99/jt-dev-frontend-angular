export function parseDateOnly(value: string | null): Date | null {
  if (!value) return null;

  const dateOnly = value.split('T')[0];

  return new Date(`${dateOnly}T00:00:00`);
}

export function formatDateOnly(date: Date | null): string | null {
  if (!date) return null;

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}
