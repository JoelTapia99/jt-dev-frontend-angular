export type FormErrors = Record<string, unknown>;

export type ErrorMessages = Record<string, string | ((error: unknown) => string)>;
