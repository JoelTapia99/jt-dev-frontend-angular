export class ProductValidationError extends Error {
  public constructor(message: string) {
    super(`Product validation failed: ${message}`);

    this.name = 'ProductValidationError';
  }
}
