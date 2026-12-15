import { Injectable, signal } from '@angular/core';
import { ApplicationException } from '@shared/application/exceptions/application.exception';
import { mapToApplicationException } from '@shared/application/exceptions/map-to-application.exception';

@Injectable({
  providedIn: 'root',
})
export class ApplicationErrorService {
  private readonly error = signal<ApplicationException | null>(null);

  public readonly currentError = this.error.asReadonly();

  public set(error: unknown): void {
    this.error.set(mapToApplicationException(error));
  }

  public clear(): void {
    this.error.set(null);
  }
}
