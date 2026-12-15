import { IProduct } from '@products/domain/model/product/Product.model';
import { PRODUCT_FORM_KEYS } from '@products/presentation/enums/product-form-keys.enum';
import { ErrorMessages } from '@shared/presentation/types/form-error-directive.types';

export const DEFAULT_PRODUCT_FORM_VALUES: IProduct = {
  id: '',
  name: '',
  description: '',
  logo: '',
  dateRevision: null,
  dateRelease: null,
};

export const FORM_ERROR_MESSAGES: Record<PRODUCT_FORM_KEYS, ErrorMessages> = {
  [PRODUCT_FORM_KEYS.id]: {
    required: 'El ID es requerido',
    minlength: 'El ID debe tener entre 3 y 10 caracteres',
    maxlength: 'El ID debe tener entre 3 y 10 caracteres',
  },
  [PRODUCT_FORM_KEYS.name]: {
    required: 'El nombre es requerido',
    minlength: 'El nombre debe tener entre 5 y 100 caracteres',
    maxlength: 'El nombre debe tener entre 5 y 100 caracteres',
  },
  [PRODUCT_FORM_KEYS.description]: {
    required: 'La descripción es requerida',
    minlength: 'La descripción debe tener entre 10 y 200 caracteres',
    maxlength: 'La descripción debe tener entre 10 y 200 caracteres',
  },
  [PRODUCT_FORM_KEYS.logo]: {
    required: 'El logo es requerido',
  },
  [PRODUCT_FORM_KEYS.dateRelease]: {
    required: 'La fecha de liberación es requerida',
    releaseDateTodayOrAfter: 'La fecha de liberación debe ser igual o posterior a hoy',
  },
  [PRODUCT_FORM_KEYS.dateRevision]: {
    required: 'La fecha de revisión es requerida',
    revisionDateOneYearAfterRelease:
      'La fecha de revisión debe ser exactamente un año posterior a la fecha de liberación',
  },
};
