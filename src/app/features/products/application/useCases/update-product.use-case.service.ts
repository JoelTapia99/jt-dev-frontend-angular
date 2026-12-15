import { inject, Service } from '@angular/core';
import { IProductHttpRepository } from '@products/application/repository/IProductHttp.repository';
import { Observable, switchMap, throwError } from 'rxjs';
import { ProductNotFoundException } from '@shared/application/exceptions/entity-not-found.exception';
import { IProduct } from '@products/domain/model/Product.model';

@Service()
export class UpdateProductUseCaseService {
  private readonly ENTITY_NAME = 'producto';
  private readonly productHttpRepository = inject(IProductHttpRepository);

  public execute(product: IProduct): Observable<{ message: string }> {
    return this.updateIfIdExists(product);
  }

  private updateIfIdExists(product: IProduct): Observable<{ message: string }> {
    return this.productHttpRepository.existsById(product.id).pipe(
      switchMap((exists: boolean) => {
        if (!exists) {
          return throwError(() => new ProductNotFoundException(this.ENTITY_NAME, product.id));
        }

        return this.updateProduct(product);
      })
    );
  }

  private updateProduct(product: IProduct): Observable<{ message: string }> {
    return this.productHttpRepository.update(product, product.id);
  }
}
