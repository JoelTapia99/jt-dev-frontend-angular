export abstract class ApplicationException extends Error {
  protected constructor(
    public readonly code: string,
    message: string,
    cause?: unknown
  ) {
    super(message, { cause });
    this.name = new.target.name;
  }
}
