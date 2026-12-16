import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Pagination } from '@shared/presentation/components/pagination/pagination.component';
import { ProductStore } from '@products/presentation/stores/product/product.store';
import { ProductDeleteModalComponent } from '@products/presentation/component/product-delete-modal/product-delete-modal.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { SpinnerService } from '@shared/presentation/services/spinner/spinner.service';
import { ApplicationErrorService } from '@shared/presentation/services/application-error/application-error.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'tcs-product-page',
  imports: [RouterLink, Pagination, ProductDeleteModalComponent, DatePipe],
  templateUrl: './product-page.component.html',
  styleUrls: ['./product-page.component.css'],
})
export class ProductPageComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly productStore = inject(ProductStore);
  private readonly spinnerService = inject(SpinnerService);
  private readonly applicationErrorService = inject(ApplicationErrorService);

  public readonly loading = this.spinnerService.visible;
  public readonly loadFailed = computed(() => this.productStore.hasError());
  public readonly paginator = this.productStore.paginator;
  public readonly productIdToDelete = signal<string | undefined>(undefined);

  public readonly visibleConfirmDeleteModal = computed(() => Boolean(this.productIdToDelete()));

  public readonly productToDeleteTitle = computed<string>(() => {
    const id = this.productIdToDelete();

    if (!id) return '';

    const product = this.productStore.getById(id);

    if (!product) {
      return '';
    }

    return `${product.name} - (${product.name})`;
  });

  public ngOnInit(): void {
    this.productStore.getAllProducts();
  }

  public searchProducts(searchTerm: InputEvent): void {
    const target = searchTerm.target as HTMLInputElement;

    this.productStore.searchProducts(target.value);
  }

  public onCancelDeleteModal(): void {
    this.productIdToDelete.set(undefined);
  }

  public confirmDeleteProduct(): void {
    const id = this.productIdToDelete();

    if (!id) return;

    this.productStore
      .deleteProduct(id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.productIdToDelete.set(undefined))
      )
      .subscribe({
        next: () => {
          this.applicationErrorService.clear();
          this.productStore.getAllProducts();
        },
      });
  }
}
