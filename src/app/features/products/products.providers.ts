import { ProductService } from './application/service/product.service';
import { ProductStore } from '@products/application/store/product.store';
import { ProductHttpRepository } from '@products/infrastructure/repository/product-http.repository';
import { IProductHttpRepository } from '@products/application/repository/IProductHttp.repository';

export const PRODUCTS_PROVIDERS = [
  ProductService,
  ProductStore,
  {
    provide: IProductHttpRepository,
    useClass: ProductHttpRepository,
  },
];
