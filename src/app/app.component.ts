import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BankHeader } from '@shared/presentation/components/bank-header/bank-header.component';
import { SpinnerComponent } from '@shared/presentation/components/spinner/spinner.component';
import { ApplicationErrorAlertComponent } from '@shared/presentation/components/application-error-alert/application-error-alert.component';

@Component({
  imports: [BankHeader, RouterOutlet, SpinnerComponent, ApplicationErrorAlertComponent],
  selector: 'tcs-root',
  templateUrl: './app.component.html',
})
export class App {}
