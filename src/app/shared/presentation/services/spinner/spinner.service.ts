import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class SpinnerService {
  private readonly isVisible = signal(false);

  public readonly visible = this.isVisible.asReadonly();

  public show(): void {
    this.isVisible.set(true);
  }

  public hide(): void {
    this.isVisible.set(false);
  }
}
