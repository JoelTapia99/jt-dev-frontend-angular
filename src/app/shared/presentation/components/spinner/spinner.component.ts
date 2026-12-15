import { Component, inject } from '@angular/core';
import { SpinnerService } from '@shared/presentation/services/spinner/spinner.service';

@Component({
  selector: 'tcs-spinner',
  templateUrl: './spinner.component.html',
  styleUrl: './spinner.component.css',
})
export class SpinnerComponent {
  public readonly spinnerService = inject(SpinnerService);
}
