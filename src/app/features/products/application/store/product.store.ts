import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Product } from '@products/domain/model/Product.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { Paginator } from '@shared/application/utils/Pagination.util';
import { ProductService } from '@products/application/service/product.service';

@Injectable()
export class ProductStore {
  private readonly destroyRef = inject(DestroyRef);
  private readonly productService = inject(ProductService);

  public readonly allProducts = signal<Product[]>([]);

  public readonly paginator = new Paginator<Product>(this.allProducts());

  public readonly hasError = signal<boolean>(false);
  public readonly loading = signal<boolean>(false);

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
          this.paginator.setData(response.data, true);
          this.hasError.set(false);
        },
        error: () => this.hasError.set(true),
      });
  }
}
