import { Component, input, model, output } from '@angular/core';

@Component({
  selector: 'tcs-product-delete-modal',
  templateUrl: './product-delete-modal.component.html',
  styleUrls: ['./product-delete-modal.component.css'],
})
export class ProductDeleteModalComponent {
  public readonly visible = model.required<boolean>();
  public readonly productTitle = input.required<string>();

  public readonly cancelClick = output<void>();
  public readonly confirmClick = output<void>();
}
