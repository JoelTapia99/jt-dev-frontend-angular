import { inject, Injectable } from '@angular/core';
import { Product } from '@products/domain/model/Product.model';
import { IProductHttpRepository } from '@products/application/repository/IProductHttp.repository';

@Injectable()
export class ProductService {
  private readonly productHttpRepository = inject(IProductHttpRepository);

  public getAllProducts() {
    return this.productHttpRepository.getAll();
  }

  public createProduct(product: Product) {
    return this.productHttpRepository.create(product);
  }

  public updateProduct(product: Product, id: Product['id']) {
    return this.productHttpRepository.update(product, id);
  }

  public deleteProduct(id: Product['id']) {
    return this.productHttpRepository.delete(id);
  }

  public existsById(id: Product['id']) {
    return this.productHttpRepository.existsById(id);
  }
}
