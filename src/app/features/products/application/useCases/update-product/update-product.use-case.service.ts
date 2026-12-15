import { inject, Service } from '@angular/core';
import { IProductHttpRepository } from '@products/application/repository/IProductHttp.repository';
import { catchError, Observable, switchMap, throwError } from 'rxjs';
import { ProductNotFoundException } from '@shared/application/exceptions/entity-not-found.exception';
import { IProduct } from '@products/domain/model/product/Product.model';
import { ISuccessfulApiResponse } from '@shared/domain/models/ApiResponse.model';
import { mapToApplicationException } from '@shared/application/exceptions/map-to-application.exception';

@Service()
export class UpdateProductUseCaseService {
  private readonly ENTITY_NAME = 'producto';
  private readonly productHttpRepository = inject(IProductHttpRepository);

  public execute(product: IProduct): Observable<ISuccessfulApiResponse<IProduct>> {
    return this.updateIfIdExists(product);
  }

  private updateIfIdExists(product: IProduct): Observable<ISuccessfulApiResponse<IProduct>> {
    return this.productHttpRepository.existsById(product.id).pipe(
      switchMap((exists: boolean) => {
        if (!exists) {
          return throwError(() => new ProductNotFoundException(this.ENTITY_NAME, product.id));
        }

        return this.updateProduct(product);
      }),
      catchError((error: unknown) => throwError(() => mapToApplicationException(error)))
    );
  }

  private updateProduct(product: IProduct): Observable<ISuccessfulApiResponse<IProduct>> {
    return this.productHttpRepository.update(product);
  }
}
