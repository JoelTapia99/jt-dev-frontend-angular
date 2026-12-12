import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BankHeader } from '@shared/presentation/components/bank-header/bank-header.component';

@Component({
  imports: [BankHeader, RouterOutlet],
  selector: 'tcs-root',
  templateUrl: './app.component.html',
})
export class App {}
