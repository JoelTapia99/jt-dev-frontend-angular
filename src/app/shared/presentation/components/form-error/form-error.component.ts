import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'tcs-form-error',
  template: `
    <span role="alert">
      {{ message() }}
    </span>
  `,
  styleUrl: './form-error.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'form-error',
  },
})
export class FormErrorComponent {
  public readonly message = input.required<string>();
}
