import { ProductService } from './application/service/product.service';
import { ProductStore } from '@products/presentation/stores/product.store';
import { ProductHttpRepository } from '@products/infrastructure/repository/product-http.repository';
import { IProductHttpRepository } from '@products/application/repository/IProductHttp.repository';
import { DeleteProductUseCaseService } from '@products/application/useCases/delete-product.use-case.service';

export const PRODUCTS_PROVIDERS = [
  DeleteProductUseCaseService,
  ProductService,
  ProductStore,
  {
    provide: IProductHttpRepository,
    useClass: ProductHttpRepository,
  },
];
