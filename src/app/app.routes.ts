import { Routes } from '@angular/router';
import { PRODUCTS_ROUTES } from './features/products/products.routes';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'productsList' },
  {
    path: '**',
    redirectTo: 'productsList',
  },
  ...PRODUCTS_ROUTES,
];
