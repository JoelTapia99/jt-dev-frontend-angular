import { IProductHttpRepository } from './infrastructure/repository/contract/product-http.repository.contract';
import { ProductHttpRepository } from './infrastructure/repository/implementation/product-http.repository';

export const PRODUCTS_PROVIDERS = [
  {
    provide: IProductHttpRepository,
    useClass: ProductHttpRepository,
  },
];
