import { Component, computed, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Pagination } from '@shared/presentation/components/pagination/pagination.component';
import { ProductStore } from '@products/application/store/product.store';

@Component({
  selector: 'tcs-product-details',
  imports: [RouterLink, Pagination],
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.css'],
})
export class ProductDetailsComponent implements OnInit {
  private readonly productStore = inject(ProductStore);

  public readonly loading = computed(() => this.productStore.loading());
  public readonly loadFailed = computed(() => this.productStore.hasError());
  public readonly paginator = this.productStore.paginator;

  public ngOnInit(): void {
    this.productStore.getAllProducts();
  }
}
