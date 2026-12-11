import { Routes } from '@angular/router';
import { ProductForm } from './features/products/presentation/pages/product-form/product-form.component';
import { ProductList } from './features/products/presentation/pages/product-list/product-list.component';

export const routes: Routes = [
  { path: '', component: ProductList, title: 'Productos financieros | BANCO' },
  { path: 'products/register', component: ProductForm, title: 'Formulario de Registro | BANCO' },
];
