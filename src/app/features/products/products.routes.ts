import { Routes } from '@angular/router';
import { ProductPageComponent } from '@products/presentation/pages/product-page/product-page.component';
import { PRODUCTS_PROVIDERS } from './products.providers';
import { ProductDetailsComponent } from '@products/presentation/component/product-details/product-details.component';

export const PRODUCTS_ROUTES: Routes = [
  {
    path: '',
    providers: PRODUCTS_PROVIDERS,
    children: [
      {
        path: 'productsList',
        component: ProductPageComponent,
        title: 'Productos financieros | BANCO',
      },
      {
        path: 'products/register',
        component: ProductDetailsComponent,
        title: 'Formulario de Registro | BANCO',
        data: { mode: 'create' },
      },
      {
        path: 'products/edit/:id',
        component: ProductDetailsComponent,
        title: 'Formulario de Edición | BANCO',
        data: { mode: 'update' },
      },
    ],
  },
];
