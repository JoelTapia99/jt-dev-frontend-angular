import { ProductService } from './application/service/product.service';
import { ProductStore } from '@products/presentation/stores/product/product.store';
import { ProductHttpRepository } from '@products/infrastructure/repository/product-http.repository';
import { IProductHttpRepository } from '@products/application/repository/IProductHttp.repository';
import { DeleteProductUseCaseService } from '@products/application/useCases/delete-product/delete-product.use-case.service';
import { CreateProductUseCaseService } from '@products/application/useCases/create-product/create-product.use-case.service';
import { UpdateProductUseCaseService } from '@products/application/useCases/update-product/update-product.use-case.service';

export const PRODUCTS_PROVIDERS = [
  CreateProductUseCaseService,
  UpdateProductUseCaseService,
  DeleteProductUseCaseService,
  ProductService,
  ProductStore,
  {
    provide: IProductHttpRepository,
    useClass: ProductHttpRepository,
  },
];
