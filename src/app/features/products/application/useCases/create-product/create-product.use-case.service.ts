import { inject, Service } from '@angular/core';
import { IProductHttpRepository } from '@products/application/repository/IProductHttp.repository';
import { catchError, Observable, switchMap, throwError } from 'rxjs';
import { IProduct } from '@products/domain/model/product/Product.model';
import { EntityAlreadyExistsException } from '@shared/application/exceptions/entity-already-exists.exception';
import { ISuccessfulApiResponse } from '@shared/domain/models/ApiResponse.model';
import { mapToApplicationException } from '@shared/application/exceptions/map-to-application.exception';

@Service()
export class CreateProductUseCaseService {
  private readonly ENTITY_NAME = 'producto';
  private readonly productHttpRepository = inject(IProductHttpRepository);

  public execute(product: IProduct): Observable<ISuccessfulApiResponse<IProduct>> {
    return this.createIfIdNotExists(product);
  }

  private createIfIdNotExists(product: IProduct): Observable<ISuccessfulApiResponse<IProduct>> {
    return this.productHttpRepository.existsById(product.id).pipe(
      switchMap((exists: boolean) => {
        if (exists) {
          return throwError(() => new EntityAlreadyExistsException(this.ENTITY_NAME, product.id));
        }

        return this.createProduct(product);
      }),
      catchError((error: unknown) => throwError(() => mapToApplicationException(error)))
    );
  }

  private createProduct(product: IProduct): Observable<ISuccessfulApiResponse<IProduct>> {
    return this.productHttpRepository.create(product);
  }
}
