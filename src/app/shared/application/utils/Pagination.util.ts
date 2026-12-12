import { computed, signal } from '@angular/core';
import {
  DEFAULT_INITIAL_PAGE,
  DEFAULT_INITIAL_PAGE_SIZE,
} from '@products/presentation/stores/page-sizes.constant';

export class Paginator<T> {
  private readonly _data = signal<T[]>([]);
  private readonly _pageSize = signal(DEFAULT_INITIAL_PAGE_SIZE);
  private readonly _currentPage = signal(DEFAULT_INITIAL_PAGE);

  public readonly pageSize = this._pageSize.asReadonly();
  public readonly currentPage = this._currentPage.asReadonly();

  public readonly totalResults = computed(() => this._data().length);

  public readonly totalPages = computed(() => Math.ceil(this.totalResults() / this.pageSize()));

  public readonly items = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();

    return this._data().slice(start, start + this.pageSize());
  });

  public readonly statusMessage = computed(() => {
    return `${this.items().length} ${this.items().length === 1 ? 'resultado' : 'resultados'} de ${this.totalResults()}.`;
  });

  public readonly totalItems = computed(() => this.items().length);

  public readonly hasNextPage = computed(() => this.currentPage() < this.totalPages());

  public readonly hasPreviousPage = computed(() => this.currentPage() > 1);

  public constructor(data: T[] = [], pageSize = DEFAULT_INITIAL_PAGE_SIZE) {
    this.setPageSize(pageSize);
    this.setData(data);
  }

  public setData(data: T[], resetPage = false): void {
    this._data.set([...data]);
    this.setPage(resetPage ? 1 : this.currentPage());
  }

  public setPage(page: number): void {
    if (!Number.isInteger(page)) {
      throw new RangeError('Page must be an integer');
    }

    this._currentPage.set(Math.max(1, Math.min(page, this.totalPages())));
  }

  public setPageSize(pageSize: number): void {
    if (!Number.isInteger(pageSize) || pageSize <= 0) {
      throw new RangeError('Invalid page size');
    }

    this._pageSize.set(pageSize);
    this.setPage(this.currentPage());
  }

  public nextPage(): void {
    this.setPage(this.currentPage() + 1);
  }

  public previousPage(): void {
    this.setPage(this.currentPage() - 1);
  }

  public firstPage(): void {
    this.setPage(1);
  }

  public lastPage(): void {
    this.setPage(this.totalPages());
  }
}
