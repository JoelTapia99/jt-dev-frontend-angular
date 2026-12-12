import { Routes } from '@angular/router';
import { ProductList } from '@products/presentation/pages/product-list/product-list.component';
import { ProductPageComponent } from '@products/presentation/pages/product-page/product-form.component';
import { PRODUCTS_PROVIDERS } from './products.providers';

export const PRODUCTS_ROUTES: Routes = [
  {
    path: '',
    providers: PRODUCTS_PROVIDERS,
    children: [
      { path: 'productsList', component: ProductList, title: 'Productos financieros | BANCO' },
      {
        path: 'products/register',
        component: ProductPageComponent,
        title: 'Formulario de Registro | BANCO',
      },
    ],
  },
];
