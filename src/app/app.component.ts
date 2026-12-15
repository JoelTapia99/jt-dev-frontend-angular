import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BankHeader } from '@shared/presentation/components/bank-header/bank-header.component';
import { SpinnerComponent } from '@shared/presentation/components/spinner/spinner.component';

@Component({
  imports: [BankHeader, RouterOutlet, SpinnerComponent],
  selector: 'tcs-root',
  templateUrl: './app.component.html',
})
export class App {}
