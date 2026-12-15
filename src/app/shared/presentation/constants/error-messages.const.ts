import { ErrorMessages } from '@shared/presentation/types/form-error-directive.types';

export const DEFAULT_ERROR_MESSAGES: ErrorMessages = {
  required: 'Este campo es obligatorio',
  email: 'Correo electrónico no válido',
  pattern: 'Formato no válido',
  minlength: 'Longitud mínima no alcanzada',
  maxlength: 'Longitud máxima superada',
  min: 'Valor inferior al permitido',
  max: 'Valor superior al permitido',
};
