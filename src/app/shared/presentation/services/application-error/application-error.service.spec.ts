import { HttpErrorResponse } from '@angular/common/http';
import { describe, expect, it } from 'vitest';
import { EntityAlreadyExistsException } from '@shared/application/exceptions/entity-already-exists.exception';
import { ApplicationErrorService } from './application-error.service';

describe('ApplicationErrorService', () => {
  it('starts without an application error', () => {
    const service = new ApplicationErrorService();

    expect(service.currentError()).toBeNull();
  });

  it('preserves an existing ApplicationException', () => {
    const service = new ApplicationErrorService();
    const error = new EntityAlreadyExistsException('producto', 'pro');

    service.set(error);

    expect(service.currentError()).toBe(error);
  });

  it('maps an HttpErrorResponse to an unexpected application exception', () => {
    const service = new ApplicationErrorService();
    const error = new HttpErrorResponse({
      status: 503,
      statusText: 'Service Unavailable',
      error: { message: 'Service unavailable' },
    });

    service.set(error);

    expect(service.currentError()).toMatchObject({
      name: 'UnexpectedApplicationException',
      code: 'UNEXPECTED_ERROR',
      message: 'Service unavailable',
    });
  });

  it('uses the HttpErrorResponse fallback message when no response message exists', () => {
    const service = new ApplicationErrorService();
    const error = new HttpErrorResponse({
      status: 500,
      statusText: 'Server Error',
    });

    service.set(error);

    expect(service.currentError()).toMatchObject({
      name: 'UnexpectedApplicationException',
      code: 'UNEXPECTED_ERROR',
    });
  });

  it('maps a generic Error to an unexpected application exception', () => {
    const service = new ApplicationErrorService();

    service.set(new Error('Repository failed'));

    expect(service.currentError()).toMatchObject({
      name: 'UnexpectedApplicationException',
      code: 'UNEXPECTED_ERROR',
      message: 'Repository failed',
    });
  });

  it('maps an unknown value to the default unexpected application exception', () => {
    const service = new ApplicationErrorService();

    service.set(undefined);

    expect(service.currentError()).toMatchObject({
      name: 'UnexpectedApplicationException',
      code: 'UNEXPECTED_ERROR',
      message: 'Ha ocurrido un error inesperado.',
    });
  });

  it('clears the current application error', () => {
    const service = new ApplicationErrorService();

    service.set(new Error('Repository failed'));

    service.clear();

    expect(service.currentError()).toBeNull();
  });

  it('replaces the previous error when set is called again', () => {
    const service = new ApplicationErrorService();

    service.set(new Error('First error'));
    service.set(new Error('Second error'));

    expect(service.currentError()).toMatchObject({
      message: 'Second error',
    });
  });
});
