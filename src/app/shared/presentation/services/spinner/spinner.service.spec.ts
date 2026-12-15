import { describe, expect, it } from 'vitest';
import { SpinnerService } from './spinner.service';

describe('SpinnerService', () => {
  it('starts with the spinner hidden', () => {
    const service = new SpinnerService();

    expect(service.visible()).toBe(false);
  });

  it('shows the spinner', () => {
    const service = new SpinnerService();

    service.show();

    expect(service.visible()).toBe(true);
  });

  it('hides the spinner', () => {
    const service = new SpinnerService();

    service.show();

    service.hide();

    expect(service.visible()).toBe(false);
  });

  it('supports repeated show and hide transitions', () => {
    const service = new SpinnerService();

    service.show();
    service.show();
    expect(service.visible()).toBe(true);

    service.hide();
    service.hide();
    expect(service.visible()).toBe(false);
  });
});
