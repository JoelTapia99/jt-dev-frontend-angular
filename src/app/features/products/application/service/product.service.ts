import { inject, Injectable } from '@angular/core';
import { IProduct } from '@products/domain/model/Product.model';
import { IProductHttpRepository } from '@products/application/repository/IProductHttp.repository';
import { DeleteProductUseCaseService } from '@products/application/useCases/delete-product.use-case.service';
import { Observable } from 'rxjs';

@Injectable()
export class ProductService {
  private readonly productHttpRepository = inject(IProductHttpRepository);
  private readonly deleteProductUseCaseService = inject(DeleteProductUseCaseService);

  public getAllProducts() {
    return this.productHttpRepository.getAll();
  }

  public createProduct(product: IProduct) {
    return this.productHttpRepository.create(product);
  }

  public updateProduct(product: IProduct, id: IProduct['id']) {
    return this.productHttpRepository.update(product, id);
  }

  public deleteProduct(id: IProduct['id']): Observable<{ message: string }> {
    return this.deleteProductUseCaseService.execute(id);
  }

  public existsById(id: IProduct['id']) {
    return this.productHttpRepository.existsById(id);
  }
}
