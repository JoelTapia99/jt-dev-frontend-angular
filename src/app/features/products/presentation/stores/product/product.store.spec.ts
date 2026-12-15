import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { IProduct } from '@products/domain/model/product/Product.model';
import { ProductService } from '@products/application/service/product.service';
import { SpinnerService } from '@shared/presentation/services/spinner/spinner.service';
import { ApplicationErrorService } from '@shared/presentation/services/application-error/application-error.service';
import { ISuccessfulApiResponse } from '@shared/domain/models/ApiResponse.model';
import { ProductStore } from './product.store';

describe('ProductStore', () => {
  let store: ProductStore;
  let productService: {
    getAllProducts: ReturnType<typeof vi.fn>;
    createProduct: ReturnType<typeof vi.fn>;
    updateProduct: ReturnType<typeof vi.fn>;
    deleteProduct: ReturnType<typeof vi.fn>;
  };
  let spinnerService: {
    show: ReturnType<typeof vi.fn>;
    hide: ReturnType<typeof vi.fn>;
  };
  let applicationErrorService: {
    clear: ReturnType<typeof vi.fn>;
  };

  const firstProduct: IProduct = {
    id: 'card',
    name: 'Credit card',
    description: 'Card product',
    logo: 'https://example.com/card.png',
    dateRelease: new Date(2026, 1, 10),
    dateRevision: new Date(2027, 1, 10),
  };

  const secondProduct: IProduct = {
    id: 'loan',
    name: 'Personal loan',
    description: 'Loan product',
    logo: 'https://example.com/loan.png',
    dateRelease: null,
    dateRevision: null,
  };

  beforeEach(() => {
    productService = {
      getAllProducts: vi.fn(),
      createProduct: vi.fn(),
      updateProduct: vi.fn(),
      deleteProduct: vi.fn(),
    };
    spinnerService = {
      show: vi.fn(),
      hide: vi.fn(),
    };
    applicationErrorService = {
      clear: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        ProductStore,
        { provide: ProductService, useValue: productService },
        { provide: SpinnerService, useValue: spinnerService },
        { provide: ApplicationErrorService, useValue: applicationErrorService },
      ],
    });

    store = TestBed.inject(ProductStore);
  });

  it('starts with an empty product list, no error, and an empty paginator', () => {
    expect(store.allProducts()).toEqual([]);
    expect(store.hasError()).toBe(false);
    expect(store.paginator.items()).toEqual([]);
  });

  it('loads products, resets pagination, clears errors, and hides the spinner', () => {
    const response = { message: 'Products retrieved', data: [firstProduct, secondProduct] };

    productService.getAllProducts.mockReturnValue(of(response));

    store.getAllProducts();

    expect(spinnerService.show).toHaveBeenCalledOnce();
    expect(spinnerService.hide).toHaveBeenCalledOnce();
    expect(store.allProducts()).toEqual([firstProduct, secondProduct]);
    expect(store.paginator.items()).toEqual([firstProduct, secondProduct]);
    expect(store.hasError()).toBe(false);
    expect(applicationErrorService.clear).toHaveBeenCalledOnce();
  });

  it('marks the store as errored and hides the spinner when loading fails', () => {
    productService.getAllProducts.mockReturnValue(
      throwError(() => new Error('Load failed'))
    );

    store.getAllProducts();

    expect(store.hasError()).toBe(true);
    expect(spinnerService.show).toHaveBeenCalledOnce();
    expect(spinnerService.hide).toHaveBeenCalledOnce();
  });

  it('finds a product by id and returns undefined for an unknown id', () => {
    store.allProducts.set([firstProduct, secondProduct]);

    expect(store.getById('card')).toBe(firstProduct);
    expect(store.getById('missing')).toBeUndefined();
  });

  it('resets pagination to all products for an empty search term', () => {
    store.allProducts.set([firstProduct, secondProduct]);
    store.paginator.setPageSize(1);
    store.paginator.setPage(1);

    store.searchProducts('');

    expect(store.paginator.items()).toEqual([firstProduct]);
    expect(store.paginator.totalResults()).toBe(2);
    expect(store.paginator.currentPage()).toBe(1);
  });

  it.each([
    ['id', 'card'],
    ['name', 'credit'],
    ['description', 'card'],
    ['logo', 'card.png'],
    ['release date', '2026-02-10'],
  ])('filters products by %s', (_field, term) => {
    store.allProducts.set([firstProduct, secondProduct]);

    store.searchProducts(term);

    expect(store.paginator.items()).toEqual([firstProduct]);
  });

  it('returns no matches for a search term that does not exist', () => {
    store.allProducts.set([firstProduct, secondProduct]);

    store.searchProducts('missing');

    expect(store.paginator.items()).toEqual([]);
    expect(store.paginator.totalResults()).toBe(0);
  });

  it('creates a product and hides the spinner on completion', async () => {
    const response: ISuccessfulApiResponse<IProduct> = {
      message: 'Product created',
      data: firstProduct,
    };

    productService.createProduct.mockReturnValue(of(response));

    await expect(firstValueFrom(store.createProduct(firstProduct))).resolves.toBe(response);
    expect(productService.createProduct).toHaveBeenCalledWith(firstProduct);
    expect(spinnerService.show).toHaveBeenCalledOnce();
    expect(spinnerService.hide).toHaveBeenCalledOnce();
  });

  it('updates a product and hides the spinner on completion', async () => {
    const response: ISuccessfulApiResponse<IProduct> = {
      message: 'Product updated',
      data: firstProduct,
    };

    productService.updateProduct.mockReturnValue(of(response));

    await expect(firstValueFrom(store.updateProduct(firstProduct))).resolves.toBe(response);
    expect(productService.updateProduct).toHaveBeenCalledWith(firstProduct);
    expect(spinnerService.show).toHaveBeenCalledOnce();
    expect(spinnerService.hide).toHaveBeenCalledOnce();
  });

  it('deletes a product and hides the spinner on completion', async () => {
    const response = { message: 'Product deleted' };

    productService.deleteProduct.mockReturnValue(of(response));

    await expect(firstValueFrom(store.deleteProduct('card'))).resolves.toBe(response);
    expect(productService.deleteProduct).toHaveBeenCalledWith('card');
    expect(spinnerService.show).toHaveBeenCalledOnce();
    expect(spinnerService.hide).toHaveBeenCalledOnce();
  });

  it('hides the spinner when a create request fails', async () => {
    productService.createProduct.mockReturnValue(
      throwError(() => new Error('Create failed'))
    );

    await expect(firstValueFrom(store.createProduct(firstProduct))).rejects.toThrow(
      'Create failed'
    );
    expect(spinnerService.hide).toHaveBeenCalledOnce();
  });
});
