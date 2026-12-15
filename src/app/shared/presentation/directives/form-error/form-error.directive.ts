import {
  ComponentRef,
  Directive,
  Injector,
  OnInit,
  Signal,
  ViewContainerRef,
  computed,
  effect,
  inject,
  input,
  inputBinding,
  signal,
} from '@angular/core';
import { NgControl } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { FormErrorComponent } from '@shared/presentation/components/form-error/form-error.component';
import { DEFAULT_ERROR_MESSAGES } from '@shared/presentation/constants/error-messages.const';
import { ErrorMessages, FormErrors } from '@shared/presentation/types/form-error-directive.types';

@Directive({
  selector: '[tcsFormError]',
  host: {
    '[class.is-invalid]': 'hasError()',
    '[attr.aria-invalid]': 'hasError() ? "true" : null',
  },
})
export class FormErrorDirective implements OnInit {
  private componentRef: ComponentRef<FormErrorComponent> | null = null;

  private readonly ngControl = inject(NgControl, { self: true });
  private readonly injector = inject(Injector);
  private readonly container = inject(ViewContainerRef);

  private readonly controlErrors = signal<Signal<FormErrors | null>>(signal(null));

  private readonly errors = computed(() => this.controlErrors()());

  private readonly errorMessage = computed(() => {
    const errors = this.errors();

    if (!errors) return '';

    const key = Object.keys(errors)[0];

    if (!key) return '';

    const messages = this.tcsFormError() || {};
    const message = messages[key] ?? DEFAULT_ERROR_MESSAGES[key] ?? 'Campo no válido';

    return typeof message === 'function' ? message(errors[key]) : message;
  });

  protected readonly hasError = computed(() => !!this.errorMessage());

  public readonly tcsFormError = input<ErrorMessages | ''>({});

  public constructor() {
    effect(() => {
      if (this.hasError()) {
        this.createError();
      } else {
        this.destroyError();
      }
    });
  }

  public ngOnInit(): void {
    const control = this.ngControl.control;

    if (!control) return;

    const getErrors = (): FormErrors | null =>
      control.invalid && (control.touched || control.dirty) ? { ...control.errors } : null;

    this.controlErrors.set(
      toSignal(control.events.pipe(map(getErrors)), {
        injector: this.injector,
        initialValue: getErrors(),
      })
    );
  }

  private createError(): void {
    if (this.componentRef) return;

    this.componentRef = this.container.createComponent(FormErrorComponent, {
      bindings: [inputBinding('message', this.errorMessage)],
    });
  }

  private destroyError(): void {
    this.componentRef?.destroy();
    this.componentRef = null;
  }
}
