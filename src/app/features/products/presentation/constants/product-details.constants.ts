import { IProduct } from '@products/domain/model/Product.model';

export const DEFAULT_PRODUCT_FORM_VALUES: IProduct = {
  id: '',
  name: '',
  description: '',
  logo: '',
  dateRevision: null,
  dateRelease: null,
};
