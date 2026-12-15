import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ApplicationException } from '@shared/application/exceptions/application.exception';
import { ApplicationErrorService } from '@shared/presentation/services/application-error/application-error.service';

export const applicationErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const applicationErrorService = inject(ApplicationErrorService);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof ApplicationException)) {
        applicationErrorService.set(error);
      }

      return throwError(() => error);
    })
  );
};
