import { inject, Service } from '@angular/core';
import { IProductHttpRepository } from '@products/application/repository/IProductHttp.repository';
import { catchError, Observable, switchMap, throwError } from 'rxjs';
import { ProductNotFoundException } from '@shared/application/exceptions/entity-not-found.exception';
import { EntityDeletionException } from '@shared/application/exceptions/entity-delete.exception';

@Service()
export class DeleteProductUseCaseService {
  private readonly ENTITY_NAME = 'producto';
  private readonly productHttpRepository = inject(IProductHttpRepository);

  public execute(id: string): Observable<{ message: string }> {
   return this.deleteIfExists(id);
  }

  private deleteIfExists(id: string): Observable<{ message: string }> {
    return this.productHttpRepository.existsById(id).pipe(
      switchMap((exists: boolean) => {
        if (!exists) {
          return throwError(() => new ProductNotFoundException(this.ENTITY_NAME, id));
        }

        return this.deleteProduct(id);
      })
    );
  }

  private deleteProduct(id: string): Observable<{ message: string }> {
    return this.productHttpRepository
      .delete(id)
      .pipe(catchError((error: unknown) => throwError(() => new EntityDeletionException(error))));
  }
}
