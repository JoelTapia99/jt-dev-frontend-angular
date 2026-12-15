import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ApplicationErrorService } from '@shared/presentation/services/application-error/application-error.service';

@Component({
  selector: 'tcs-application-error-alert',
  templateUrl: './application-error-alert.component.html',
  styleUrl: './application-error-alert.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApplicationErrorAlertComponent {
  public readonly applicationErrorService = inject(ApplicationErrorService);

  public clearError(): void {
    this.applicationErrorService.clear();
  }
}
