import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ErrorMessages } from '@shared/presentation/types/form-error-directive.types';
import { FormErrorDirective } from './form-error.directive';

@Component({
  imports: [ReactiveFormsModule, FormErrorDirective],
  template: `
    <input tcsFormError [tcsFormError]="customMessages" [formControl]="nameControl" />
    <input tcsFormError [formControl]="emailControl" />
    <input tcsFormError [tcsFormError]="fallbackMessages" [formControl]="unknownControl" />
  `,
})
class TestHostComponent {
  public customMessages: ErrorMessages = {
    required: 'El nombre es requerido',
  };

  public readonly nameControl = new FormControl('', Validators.required);
  public readonly emailControl = new FormControl('', Validators.required);
  public readonly unknownControl = new FormControl('', { validators: () => ({ unknown: true }) });
  public readonly fallbackMessages: ErrorMessages = {};
}

describe('FormErrorDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
    });

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('does not display an error for an untouched invalid control', () => {
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input');

    expect(input.classList.contains('is-invalid')).toBe(false);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(fixture.nativeElement.querySelector('tcs-form-error')).toBeNull();
  });

  it('uses a custom required message and sets invalid host state when touched', () => {
    fixture.detectChanges();
    host.nameControl.markAsTouched();
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input');

    expect(input.classList.contains('is-invalid')).toBe(true);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(fixture.nativeElement.querySelector('tcs-form-error').textContent.trim()).toBe(
      'El nombre es requerido'
    );
  });

  it('uses a default message when no custom message is provided', () => {
    fixture.detectChanges();
    host.emailControl.markAsDirty();
    fixture.detectChanges();

    const inputs = fixture.nativeElement.querySelectorAll('input');

    expect(inputs[1].classList.contains('is-invalid')).toBe(true);
    expect(inputs[1].getAttribute('aria-invalid')).toBe('true');
  });

  it('supports function-based custom error messages', () => {
    const messageComponent = TestBed.createComponent(TestHostComponent);
    const messageHost = messageComponent.componentInstance;

    messageHost.customMessages = {
      required: (error: unknown) =>
        typeof error === 'object' && error !== null ? 'Required with details' : 'Required',
    };
    messageComponent.detectChanges();
    messageHost.nameControl.markAsTouched();
    messageComponent.detectChanges();

    expect(messageComponent.nativeElement.querySelector('tcs-form-error').textContent.trim()).toBe(
      'Required'
    );
    messageComponent.destroy();
  });

  it('uses the generic fallback message for an unknown error key', () => {
    fixture.detectChanges();
    host.unknownControl.markAsTouched();
    fixture.detectChanges();

    const inputs = fixture.nativeElement.querySelectorAll('input');
    const errorComponents = fixture.nativeElement.querySelectorAll('tcs-form-error');

    expect(inputs[2].classList.contains('is-invalid')).toBe(true);
    expect(errorComponents[0].textContent.trim()).toBe('Campo no válido');
  });

  it('removes host error state and the rendered component after becoming valid', () => {
    fixture.detectChanges();
    host.nameControl.markAsTouched();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('tcs-form-error')).not.toBeNull();

    host.nameControl.setValue('valid');

    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input');

    expect(input.classList.contains('is-invalid')).toBe(false);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(fixture.nativeElement.querySelector('tcs-form-error')).toBeNull();
  });
});
