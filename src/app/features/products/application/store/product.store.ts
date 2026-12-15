import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { IProduct } from '@products/domain/model/Product.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { Paginator } from '@shared/application/utils/Pagination.util';
import { ProductService } from '@products/application/service/product.service';

@Injectable()
export class ProductStore {
  private readonly destroyRef = inject(DestroyRef);
  private readonly productService = inject(ProductService);

  public readonly allProducts = signal<IProduct[]>([]);

  public readonly paginator = new Paginator<IProduct>(this.allProducts());

  public readonly hasError = signal<boolean>(false);
  public readonly loading = signal<boolean>(false);
  public readonly actionStatus = signal<'idle' | 'success' | 'error'>('idle');

  public getAllProducts() {
    this.loading.set(true);
    this.productService
      .getAllProducts()
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => {
          this.allProducts.set(response.data);
          this.paginator.setData(response.data, true);
          this.hasError.set(false);
        },
        error: () => this.hasError.set(true),
      });
  }

  public getById(id: IProduct['id']): IProduct | undefined {
    return this.allProducts().find(product => product.id === id);
  }

  public createProduct(product: IProduct): void {
    this.executeAction(() => this.productService.createProduct(product));
  }

  public updateProduct(product: IProduct, id: IProduct['id']): void {
    this.executeAction(() => this.productService.updateProduct(product, id));
  }

  private executeAction(action: () => ReturnType<ProductService['createProduct']>): void {
    this.loading.set(true);
    this.actionStatus.set('idle');
    action()
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => this.actionStatus.set('success'),
        error: () => {
          this.hasError.set(true);
          this.actionStatus.set('error');
        },
      });
  }
}
