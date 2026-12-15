export const isNullish = (value: unknown): boolean => value === null || value === undefined;

export const isNotNullish = (value: unknown): boolean => !isNullish(value);

