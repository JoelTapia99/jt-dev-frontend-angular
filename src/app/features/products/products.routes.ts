import { Routes } from '@angular/router';
import { ProductPageComponent } from '@products/presentation/pages/product-page/product-page.component';
import { ProductPageComponent } from '@products/presentation/pages/product-page/product-page.component';
import { PRODUCTS_PROVIDERS } from './products.providers';

export const PRODUCTS_ROUTES: Routes = [
  {
    path: '',
    providers: PRODUCTS_PROVIDERS,
    children: [
      { path: 'productsList', component: ProductPageComponent, title: 'Productos financieros | BANCO' },
      {
        path: 'products/register',
        component: ProductPageComponent,
        title: 'Formulario de Registro | BANCO',
      },
    ],
  },
];
