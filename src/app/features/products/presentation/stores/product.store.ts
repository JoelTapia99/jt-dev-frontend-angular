import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { IProduct } from '@products/domain/model/Product.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, Observable } from 'rxjs';
import { Paginator } from '@shared/application/utils/Pagination.util';
import { ProductService } from '@products/application/service/product.service';
import { SpinnerService } from '@shared/presentation/services/spinner.service';
import { ISuccessfulApiResponse } from '@shared/domain/models/ApiResponse.model';
import { ApplicationErrorService } from '@shared/presentation/services/application-error.service';

@Injectable()
export class ProductStore {
  private readonly destroyRef = inject(DestroyRef);
  private readonly productService = inject(ProductService);
  private readonly spinnerService = inject(SpinnerService);
  private readonly applicationErrorService = inject(ApplicationErrorService);

  public readonly allProducts = signal<IProduct[]>([]);
  public readonly paginator = new Paginator<IProduct>(this.allProducts());

  public readonly hasError = signal<boolean>(false);
  public readonly actionStatus = signal<'idle' | 'success' | 'error'>('idle');

  public searchProducts(searchTerm: string): void {
    const matchedProducts: IProduct[] = [];

    if (!searchTerm) {
      this.paginator.setData(this.allProducts(), true);

      return;
    }

    for (const product of this.allProducts()) {
      const isMatch = this.matchesSearch(product, searchTerm);

      if (isMatch) {
        matchedProducts.push(product);
      }
    }

    this.paginator.setData(matchedProducts, true);
  }

  public getAllProducts() {
    this.spinnerService.show();

    this.productService
      .getAllProducts()
      .pipe(
        finalize(() => this.spinnerService.hide()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => {
          this.allProducts.set(response.data);
          this.paginator.setData(response.data, true);
          this.hasError.set(false);
          this.applicationErrorService.clear();
        },
        error: (error: unknown) => {
          this.hasError.set(true);
          this.applicationErrorService.set(error);
        },
      });
  }

  public getById(id: IProduct['id']): IProduct | undefined {
    return this.allProducts().find(product => product.id === id);
  }

  public deleteProduct(id: IProduct['id']): Observable<{ message: string }> {
    this.spinnerService.show();

    return this.productService.deleteProduct(id).pipe(finalize(() => this.spinnerService.hide()));
  }

  public createProduct(product: IProduct): Observable<ISuccessfulApiResponse<IProduct>> {
    this.spinnerService.show();

    return this.productService
      .createProduct(product)
      .pipe(finalize(() => this.spinnerService.hide()));
  }

  public updateProduct(product: IProduct): Observable<ISuccessfulApiResponse<IProduct>> {
    this.spinnerService.show();

    return this.productService
      .updateProduct(product)
      .pipe(finalize(() => this.spinnerService.hide()));
  }

  private matchesSearch(product: IProduct, term: string): boolean {
    if (!term) return true;

    const searchableFields = [
      product.id,
      product.name,
      product.description,
      product.logo,
      this.toSearchableDate(product.dateRelease),
      this.toSearchableDate(product.dateRevision),
    ];

    return searchableFields.some(field => field.toLowerCase().includes(term));
  }

  private toSearchableDate(date: Date | null): string {
    if (!date) return '';

    return date.toISOString().slice(0, 10);
  }
}
