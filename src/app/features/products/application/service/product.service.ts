import { inject, Injectable } from '@angular/core';
import { IProduct } from '@products/domain/model/product/Product.model';
import { IProductHttpRepository } from '@products/application/repository/IProductHttp.repository';
import { DeleteProductUseCaseService } from '@products/application/useCases/delete-product/delete-product.use-case.service';
import { Observable } from 'rxjs';
import { UpdateProductUseCaseService } from '@products/application/useCases/update-product/update-product.use-case.service';
import { CreateProductUseCaseService } from '@products/application/useCases/create-product/create-product.use-case.service';
import { ISuccessfulApiResponse } from '@shared/domain/models/ApiResponse.model';

@Injectable()
export class ProductService {
  private readonly productHttpRepository = inject(IProductHttpRepository);
  private readonly deleteProductUseCaseService = inject(DeleteProductUseCaseService);
  private readonly createProductUseCaseService = inject(CreateProductUseCaseService);
  private readonly updateProductUseCaseService = inject(UpdateProductUseCaseService);

  public getAllProducts() {
    return this.productHttpRepository.getAll();
  }

  public createProduct(product: IProduct): Observable<ISuccessfulApiResponse<IProduct>> {
    return this.createProductUseCaseService.execute(product);
  }

  public updateProduct(product: IProduct): Observable<ISuccessfulApiResponse<IProduct>> {
    return this.updateProductUseCaseService.execute(product);
  }

  public deleteProduct(id: IProduct['id']): Observable<{ message: string }> {
    return this.deleteProductUseCaseService.execute(id);
  }
}
