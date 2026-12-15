import {
  HttpRequest,
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EntityAlreadyExistsException } from '@shared/application/exceptions/entity-already-exists.exception';
import { ApplicationErrorService } from '@shared/presentation/services/application-error/application-error.service';
import { applicationErrorInterceptor } from './application-error.interceptor';

describe('applicationErrorInterceptor', () => {
  let httpClient: HttpClient;
  let httpTestingController: HttpTestingController;
  let applicationErrorService: {
    set: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    applicationErrorService = {
      set: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([applicationErrorInterceptor])),
        provideHttpClientTesting(),
        {
          provide: ApplicationErrorService,
          useValue: applicationErrorService,
        },
      ],
    });

    httpClient = TestBed.inject(HttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('passes successful responses through without setting an application error', async () => {
    const responsePromise = firstValueFrom(
      httpClient.get<{ message: string }>('/test')
    );
    const request = httpTestingController.expectOne('/test');

    request.flush({ message: 'Success' });

    await expect(responsePromise).resolves.toEqual({ message: 'Success' });
    expect(applicationErrorService.set).not.toHaveBeenCalled();
  });

  it('reports an HTTP error and rethrows the original HttpErrorResponse', async () => {
    const responsePromise = firstValueFrom(httpClient.get('/test'));
    const request = httpTestingController.expectOne('/test');

    request.flush(
      { message: 'Server unavailable' },
      { status: 503, statusText: 'Service Unavailable' }
    );

    await expect(responsePromise).rejects.toBeInstanceOf(HttpErrorResponse);
    expect(applicationErrorService.set).toHaveBeenCalledOnce();

    const reportedError = applicationErrorService.set.mock.calls[0][0];
    expect(reportedError).toBeInstanceOf(HttpErrorResponse);
  });

  it('does not report an ApplicationException and rethrows it unchanged', async () => {
    const applicationError = new EntityAlreadyExistsException(
      'producto',
      'pro'
    );
    const request = new HttpRequest('GET', '/test');
    const response$ = TestBed.runInInjectionContext(() =>
      applicationErrorInterceptor(request, () =>
        throwError(() => applicationError)
      )
    );

    await expect(firstValueFrom(response$)).rejects.toBe(applicationError);
    expect(applicationErrorService.set).not.toHaveBeenCalled();
  });

  it('handles client-side HTTP errors', async () => {
    const responsePromise = firstValueFrom(httpClient.get('/test'));
    const request = httpTestingController.expectOne('/test');

    request.error(new ProgressEvent('error'));

    await expect(responsePromise).rejects.toBeInstanceOf(HttpErrorResponse);
    expect(applicationErrorService.set).toHaveBeenCalledOnce();
  });
});
